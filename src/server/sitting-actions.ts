"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditSitting, canWriteLog, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { dayKey } from "@/lib/format";
import { enqueueKickSum } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseSitting } from "@/lib/validators";
import { requireUser } from "@/server/session";

function touchLedger() {
  revalidatePath("/dashboard");
  revalidatePath("/sittings");
  revalidatePath("/days");
  revalidatePath("/weeks");
  revalidatePath("/calendar");
  revalidatePath("/admin");
  revalidatePath("/admin/sittings");
  revalidatePath("/admin/days");
  revalidatePath("/admin/jobs");
}

function deskOrOffice(returnTo: FormDataEntryValue | null, id: string) {
  return returnTo === "/admin/sittings" ? `/admin/sittings/${id}` : `/sittings/${id}`;
}

export async function saveSitting(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteLog(actor)) return { error: "You cannot edit this ledger." };
  const parsed = parseSitting(formData);
  if (!parsed.ok) return parsed;

  const id = String(formData.get("id") || "");
  const returnTo = formData.get("returnTo");
  const ownerId = await resolveOwnerId(actor, String(formData.get("userId") || ""));
  if (!ownerId) return { error: "Choose a person who still has an account." };

  const { weekNumber, kickCount, satOn, note } = parsed.data;

  if (id) {
    const existing = await prisma.sitting.findUnique({ where: { id } });
    if (!existing || !canEditSitting(actor, existing.userId)) return { error: "That sitting is not in your ledger." };
    await prisma.sitting.update({
      where: { id },
      data: { userId: ownerId, weekNumber, kickCount, satOn, note },
    });
    await prisma.sitting.updateMany({
      where: { userId: ownerId, satOn, NOT: { id } },
      data: { weekNumber },
    });
    await writeAudit(
      actor.id,
      "sitting.update",
      "Sitting",
      id,
      `Week ${weekNumber}, count ${kickCount}, day ${dayKey(satOn)}.`,
    );
    await enqueueKickSum(actor.id, { userId: existing.userId, day: dayKey(existing.satOn) });
    if (existing.userId !== ownerId || dayKey(existing.satOn) !== dayKey(satOn)) {
      await enqueueKickSum(actor.id, { userId: ownerId, day: dayKey(satOn) });
    }
    touchLedger();
    redirect(`${deskOrOffice(returnTo, id)}?saved=1`);
  }

  const created = await prisma.sitting.create({
    data: { userId: ownerId, weekNumber, kickCount, satOn, note },
  });
  await prisma.sitting.updateMany({
    where: { userId: ownerId, satOn, NOT: { id: created.id } },
    data: { weekNumber },
  });
  await writeAudit(
    actor.id,
    "sitting.create",
    "Sitting",
    created.id,
    `Week ${weekNumber}, count ${kickCount}, day ${dayKey(satOn)}.`,
  );
  await enqueueKickSum(actor.id, { userId: ownerId, day: dayKey(satOn) });
  touchLedger();
  redirect(`${deskOrOffice(returnTo, created.id)}?saved=1`);
}

export async function deleteSitting(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const returnTo = formData.get("returnTo") === "/admin/sittings" ? "/admin/sittings" : "/sittings";
  if (formData.get("confirm") !== "on") redirect(`${returnTo}/${id}?error=confirm`);
  const existing = await prisma.sitting.findUnique({ where: { id } });
  if (!existing || !canEditSitting(actor, existing.userId)) redirect(returnTo);
  await prisma.sitting.delete({ where: { id } });
  await writeAudit(actor.id, "sitting.delete", "Sitting", id, `Removed a sitting on ${dayKey(existing.satOn)}.`);
  await enqueueKickSum(actor.id, { userId: existing.userId, day: dayKey(existing.satOn) });
  touchLedger();
  redirect(`${returnTo}?saved=1`);
}
