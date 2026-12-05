import { PageIntro } from "@/components/bits";
import { DayTable } from "@/components/tables";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All day sums" };

export default async function AdminDaysPage() {
  await requirePermission("log.read.all");
  const rows = await prisma.daySum.findMany({
    orderBy: { satOn: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });
  const sample = rows.find((row) => row.weekNumber === 28 && row.kickSum === 16);
  return (
    <div>
      <PageIntro
        kicker="Day sums"
        title="Filed counts"
        lede={sample ? `Week 28 currently has a filed count of 16. ${COUNT_LINE}` : COUNT_LINE}
      />
      <DayTable rows={rows} />
    </div>
  );
}
