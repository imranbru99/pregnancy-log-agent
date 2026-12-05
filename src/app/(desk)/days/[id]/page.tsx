import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { canViewSitting } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayKey, formatDay, formatWhen } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Day sum" };

export default async function DaySumPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const row = await prisma.daySum.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } } },
  });
  if (!row || !canViewSitting(user, row.userId)) notFound();
  const sittings = await prisma.sitting.findMany({
    where: { userId: row.userId, satOn: row.satOn },
    orderBy: { createdAt: "asc" },
  });
  const live = sittings.reduce((total, sitting) => total + sitting.kickCount, 0);
  const stale = live !== row.kickSum || sittings.length !== row.sittingCount;
  return (
    <div>
      <PageIntro
        kicker="Filed count"
        title={`${row.kickSum} on ${formatDay(row.satOn)}`}
        lede={`Week number repeated: ${row.weekNumber}. ${COUNT_LINE}`}
      />
      <div className="stats">
        <div className="stat">
          <b>{row.kickSum}</b>
          Filed count
        </div>
        <div className="stat">
          <b>{row.weekNumber}</b>
          Week number repeated
        </div>
        <div className="stat">
          <b>{row.sittingCount}</b>
          Sittings in the filing
        </div>
      </div>
      <p>
        {row.user.name} · {row.user.email}. Filed {formatWhen(row.filedAt)} UTC.
      </p>
      {stale ? (
        <p className="note-ok">
          The sittings now add to {live} across {sittings.length} row{sittings.length === 1 ? "" : "s"}. The filed count stays {row.kickSum} until KICK_SUM runs again.
        </p>
      ) : (
        <p>The sittings on this day still add to the filed count.</p>
      )}
      <h2>Sittings included</h2>
      <ul>
        {sittings.map((sitting) => (
          <li key={sitting.id}>
            <Link href={`/sittings/${sitting.id}`}>
              {sitting.kickCount} kicks · week {sitting.weekNumber}
            </Link>
            {sitting.note ? ` · ${sitting.note}` : ""}
          </li>
        ))}
        {!sittings.length ? <li>No sittings remain for {dayKey(row.satOn)}. Run the job to clear this filed row.</li> : null}
      </ul>
    </div>
  );
}
