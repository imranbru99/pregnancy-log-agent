import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { SittingTable } from "@/components/tables";
import { canReadLog, sittingWhere } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { parseDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Sittings" };

export default async function SittingsPage({
  searchParams,
}: {
  searchParams: Promise<{ on?: string; week?: string; saved?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const where = sittingWhere(user);
  const day = query.on ? parseDay(query.on) : null;
  const week = query.week && /^\d+$/.test(query.week) ? Number(query.week) : null;
  if (day) where.satOn = day;
  if (week && week >= 1 && week <= 42) where.weekNumber = week;
  const rows = canReadLog(user)
    ? await prisma.sitting.findMany({
        where,
        orderBy: [{ satOn: "desc" }, { createdAt: "desc" }],
        include: { user: { select: { name: true, email: true } } },
      })
    : [];
  return (
    <div>
      <PageIntro
        kicker="Sittings"
        title="Kick counts you typed"
        lede={`Each row is one sitting. ${COUNT_LINE}`}
      />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/sittings/new">
          New sitting
        </Link>
      </p>
      <SittingTable rows={rows} base="/sittings" />
    </div>
  );
}
