import { writeAudit } from "@/lib/audit";
import { COUNT_LINE, KICK_SUM } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayKey, formatDay, parseDay } from "@/lib/format";
import { sumEnabled } from "@/lib/settings";

type SumPayload = { userId?: string; day?: string };

export function parseSumPayload(payload: string): SumPayload {
  try {
    const parsed = JSON.parse(payload) as SumPayload;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      day: typeof parsed.day === "string" ? parsed.day : undefined,
    };
  } catch {
    return {};
  }
}

export async function commitDaySum(userId: string, satOn: Date, actorId: string | null) {
  const person = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, notifyOnSum: true },
  });
  if (!person) throw new Error("That person is no longer on this install.");

  const sittings = await prisma.sitting.findMany({
    where: { userId, satOn },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  const day = dayKey(satOn);

  if (sittings.length === 0) {
    await prisma.daySum.deleteMany({ where: { userId, satOn } });
    await writeAudit(actorId, "daysum.clear", "DaySum", null, `No sittings remain on ${day} for ${person.email}.`);
    return `No sittings remain on ${day} for ${person.name}. Any filed sum for that day was removed. ${COUNT_LINE}`;
  }

  const weeks = [...new Set(sittings.map((sitting) => sitting.weekNumber))];
  const weekNumber = sittings[sittings.length - 1].weekNumber;
  const kickSum = sittings.reduce((total, sitting) => total + sitting.kickCount, 0);
  const sittingCount = sittings.length;
  const existing = await prisma.daySum.findUnique({ where: { userId_satOn: { userId, satOn } } });
  const changed =
    !existing ||
    existing.kickSum !== kickSum ||
    existing.weekNumber !== weekNumber ||
    existing.sittingCount !== sittingCount;

  const filed = await prisma.daySum.upsert({
    where: { userId_satOn: { userId, satOn } },
    create: { userId, satOn, weekNumber, kickSum, sittingCount },
    update: { weekNumber, kickSum, sittingCount, filedAt: new Date() },
  });

  if (changed && person.notifyOnSum) {
    await prisma.notification.create({
      data: {
        userId,
        title: `Count filed for ${formatDay(satOn)}`,
        body: `Weekline filed ${kickSum} as the sum of ${sittingCount} sitting${sittingCount === 1 ? "" : "s"} and repeated week ${weekNumber}. ${COUNT_LINE}`,
      },
    });
  }

  const weekNote =
    weeks.length > 1
      ? `Sittings on this day used weeks ${weeks.join(", ")}; the filed row repeats week ${weekNumber} from the latest sitting.`
      : `Week number repeated: ${weekNumber}.`;

  await writeAudit(
    actorId,
    "daysum.file",
    "DaySum",
    filed.id,
    `Filed ${kickSum} for ${person.email} on ${day}. ${weekNote}`,
  );

  return `Filed ${kickSum} kicks across ${sittingCount} sitting${sittingCount === 1 ? "" : "s"} for ${day}. ${weekNote} ${COUNT_LINE}`;
}

export async function applyKickSum(payload: string, actorId: string | null) {
  const parsed = parseSumPayload(payload);
  if (!parsed.userId || !parsed.day) throw new Error("KICK_SUM needs a userId and a day.");
  const satOn = parseDay(parsed.day);
  if (!satOn) throw new Error("KICK_SUM day must be YYYY-MM-DD.");

  const person = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, name: true },
  });
  if (!person) throw new Error("That person is no longer on this install.");

  const enabled = await sumEnabled();
  if (!enabled) {
    const count = await prisma.sitting.count({ where: { userId: parsed.userId, satOn } });
    await writeAudit(
      actorId,
      "daysum.skip",
      "User",
      person.id,
      `Skipped ${parsed.day} because sumEnabled is off.`,
    );
    return `Skipped ${count} sitting${count === 1 ? "" : "s"} on ${parsed.day} for ${person.name} because sumEnabled is off. The filed sum was left unchanged. ${COUNT_LINE}`;
  }

  return commitDaySum(parsed.userId, satOn, actorId);
}

async function samePending(userId: string, day: string) {
  const pending = await prisma.job.findMany({
    where: { type: KICK_SUM, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parseSumPayload(job.payload);
    return parsed.userId === userId && parsed.day === day;
  });
}

export async function enqueueKickSum(createdById: string, payload: { userId: string; day: string }, runAt = new Date()) {
  if (!payload.userId || !payload.day) return null;
  if (await samePending(payload.userId, payload.day)) return null;
  return prisma.job.create({
    data: {
      type: KICK_SUM,
      payload: JSON.stringify({ userId: payload.userId, day: payload.day }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== KICK_SUM) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applyKickSum(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
