import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { email: true } } },
  });
  return (
    <div>
      <PageIntro kicker="Notices" title="Filed-count notes" lede={COUNT_LINE} />
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            {row.user.email} · {row.title} · {row.read ? "Read" : "Unread"} · {formatWhen(row.createdAt)} UTC
            <div>{row.body}</div>
          </li>
        ))}
        {!rows.length ? <li>No notices yet.</li> : null}
      </ul>
    </div>
  );
}
