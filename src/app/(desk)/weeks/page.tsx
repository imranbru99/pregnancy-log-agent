import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { canReadLog, daySumWhere, sittingWhere } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayKey, formatDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Week list" };

export default async function WeeksPage() {
  const user = await requireUser();
  if (!canReadLog(user)) {
    return (
      <div>
        <PageIntro kicker="Week list" title="No ledger access" lede={COUNT_LINE} />
      </div>
    );
  }
  const [sittings, sums] = await Promise.all([
    prisma.sitting.findMany({
      where: sittingWhere(user),
      orderBy: [{ weekNumber: "asc" }, { satOn: "asc" }, { createdAt: "asc" }],
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.daySum.findMany({ where: daySumWhere(user) }),
  ]);
  const sumKey = new Map(sums.map((row) => [`${row.userId}:${dayKey(row.satOn)}`, row]));
  const weeks = new Map<number, typeof sittings>();
  for (const sitting of sittings) {
    const list = weeks.get(sitting.weekNumber) ?? [];
    list.push(sitting);
    weeks.set(sitting.weekNumber, list);
  }

  return (
    <div>
      <PageIntro
        kicker="Week list"
        title="Days under the week number you typed"
        lede={`Weeks you have not used are absent. This list does not add days into a weekly score. ${COUNT_LINE}`}
      />
      {[...weeks.entries()].map(([week, rows]) => {
        const days = new Map<string, typeof rows>();
        for (const row of rows) {
          const key = `${row.userId}:${dayKey(row.satOn)}`;
          const list = days.get(key) ?? [];
          list.push(row);
          days.set(key, list);
        }
        return (
          <section className="week-block" key={week}>
            <h2>Week {week}</h2>
            <ul>
              {[...days.entries()].map(([key, dayRows]) => {
                const filed = sumKey.get(key);
                const counts = dayRows.map((row) => row.kickCount).join(", ");
                return (
                  <li key={key}>
                    {formatDay(dayRows[0].satOn)}
                    {user.role === "USER" ? "" : ` · ${dayRows[0].user.name}`} · sittings {counts}
                    {filed ? (
                      <>
                        {" "}
                        · filed count <Link href={`/days/${filed.id}`}>{filed.kickSum}</Link>, week repeated {filed.weekNumber}
                      </>
                    ) : (
                      " · not filed yet"
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {!weeks.size ? <p>No sittings yet. The week list fills when you log a week number.</p> : null}
    </div>
  );
}
