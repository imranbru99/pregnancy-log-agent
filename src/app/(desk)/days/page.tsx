import { Flash, PageIntro } from "@/components/bits";
import { DayTable } from "@/components/tables";
import { canReadLog, daySumWhere } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { sumEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Day sums" };

export default async function DaysPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const enabled = await sumEnabled();
  const rows = canReadLog(user)
    ? await prisma.daySum.findMany({
        where: daySumWhere(user),
        orderBy: { satOn: "desc" },
        include: { user: { select: { name: true, email: true } } },
      })
    : [];
  return (
    <div>
      <PageIntro
        kicker="Day sums"
        title="Counts the job has filed"
        lede={`${COUNT_LINE} Filing is ${enabled ? "on" : "off, so the job skips"}. A new sitting keeps the previous filed count until KICK_SUM runs.`}
      />
      <Flash saved={query.saved} />
      <DayTable rows={rows} />
    </div>
  );
}
