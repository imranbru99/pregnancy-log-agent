import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { DayTable, SittingTable } from "@/components/tables";
import { daySumWhere, sittingWhere, canReadLog } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { parseSumPayload } from "@/lib/jobs";
import { sumEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const enabled = await sumEnabled();
  if (!canReadLog(user)) {
    return (
      <div>
        <PageIntro kicker="Dashboard" title="Ledger closed" lede={COUNT_LINE} />
        <p>Your role cannot read a ledger.</p>
      </div>
    );
  }
  const [sittings, sums, pendingJobs] = await Promise.all([
    prisma.sitting.findMany({
      where: sittingWhere(user),
      orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.daySum.findMany({
      where: daySumWhere(user),
      orderBy: { satOn: "desc" },
      take: 6,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.job.findMany({ where: { type: "KICK_SUM", status: "pending" }, select: { payload: true } }),
  ]);
  const waiting = pendingJobs.filter((job) => {
    const parsed = parseSumPayload(job.payload);
    return user.role !== "USER" || parsed.userId === user.id;
  }).length;
  const spotlight = sums.find((row) => row.weekNumber === 28 && row.kickSum === 16);

  return (
    <div>
      <PageIntro
        kicker="Dashboard"
        title={spotlight ? "Filed count 16 at week 28" : "Your ledger"}
        lede={
          spotlight
            ? `The sample day for ${spotlight.user.email} files 16 kicks and repeats week 28. ${COUNT_LINE}`
            : `Recent sittings and filed day sums. ${COUNT_LINE}`
        }
      />
      <div className="stats">
        <div className="stat">
          <b>{sittings.length}</b>
          Recent sittings shown
        </div>
        <div className="stat">
          <b>{sums.length}</b>
          Recent filed days
        </div>
        <div className="stat">
          <b>{waiting}</b>
          KICK_SUM jobs waiting
        </div>
        <div className="stat">
          <b>{enabled ? "On" : "Off"}</b>
          sumEnabled {enabled ? "files counts" : "makes the job skip"}
        </div>
      </div>
      <h2>Filed day sums</h2>
      <DayTable rows={sums} />
      <h2>Sittings</h2>
      <SittingTable rows={sittings} base="/sittings" />
      <p>
        <Link className="btn" href="/sittings/new">
          Log a sitting
        </Link>
      </p>
    </div>
  );
}
