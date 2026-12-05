import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { canReadLog, daySumWhere, sittingWhere } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayKey, monthCells, monthLabel, parseMonth, shiftMonth } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Calendar" };

const HEADS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const latest = canReadLog(user)
    ? await prisma.sitting.findFirst({ where: sittingWhere(user), orderBy: { satOn: "desc" } })
    : null;
  const { year, month } = parseMonth(query.month, latest?.satOn ?? new Date());
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  const [sittings, sums] = canReadLog(user)
    ? await Promise.all([
        prisma.sitting.findMany({ where: { ...sittingWhere(user), satOn: { gte: start, lt: end } } }),
        prisma.daySum.findMany({ where: { ...daySumWhere(user), satOn: { gte: start, lt: end } } }),
      ])
    : [[], []];
  const byDay = new Map<string, { kicks: number[]; sumId?: string; kickSum?: number }>();
  for (const sitting of sittings) {
    const key = dayKey(sitting.satOn);
    const cell = byDay.get(key) ?? { kicks: [] };
    cell.kicks.push(sitting.kickCount);
    byDay.set(key, cell);
  }
  for (const sum of sums) {
    const key = dayKey(sum.satOn);
    const cell = byDay.get(key) ?? { kicks: [] };
    cell.sumId = sum.id;
    cell.kickSum = sum.kickSum;
    byDay.set(key, cell);
  }
  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const cells = monthCells(year, month);

  return (
    <div>
      <PageIntro
        kicker="Calendar"
        title={monthLabel(year, month)}
        lede={`A number in a cell is a filed count. ${COUNT_LINE}`}
      />
      <p style={{ display: "flex", gap: "0.6rem" }}>
        <Link className="btn btn-ghost" href={`/calendar?month=${prev.year}-${String(prev.month).padStart(2, "0")}`}>
          Previous
        </Link>
        <Link className="btn btn-ghost" href={`/calendar?month=${next.year}-${String(next.month).padStart(2, "0")}`}>
          Next
        </Link>
      </p>
      <div className="cal" style={{ marginTop: "1rem" }}>
        {HEADS.map((label) => (
          <div className="cal-head" key={label}>
            {label}
          </div>
        ))}
        {cells.map((cell, index) => {
          if (!cell.iso || cell.day == null) return <div className="cal-cell cal-empty" key={`e-${index}`} />;
          const info = byDay.get(cell.iso);
          const href = info?.sumId ? `/days/${info.sumId}` : info ? `/sittings?on=${cell.iso}` : `/sittings?on=${cell.iso}`;
          return (
            <Link className="cal-cell" key={cell.iso} href={href}>
              <strong>{cell.day}</strong>
              {info?.kickSum != null ? <span>Count {info.kickSum}</span> : info ? <span>Logged, not filed</span> : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
