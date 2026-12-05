import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageIntro kicker="Notices" title="When a count was filed" lede={COUNT_LINE} />
      {rows.some((row) => !row.read) ? (
        <form action={markAllNotifications}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      <div className="stack" style={{ marginTop: "1rem" }}>
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <p className="muted">
              {formatWhen(row.createdAt)} UTC · {row.read ? "Read" : "Unread"}
            </p>
            {!row.read ? (
              <form action={markNotification}>
                <input type="hidden" name="id" value={row.id} />
                <button className="btn btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            ) : null}
          </article>
        ))}
        {!rows.length ? <p>No notices yet. A notice appears after KICK_SUM files a count, if you left that preference on.</p> : null}
      </div>
    </div>
  );
}
