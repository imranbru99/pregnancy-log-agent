import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { sumEnabled } from "@/lib/settings";
import { processJobs } from "@/server/admin-actions";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHome() {
  await requireOffice();
  const [users, sittings, sums, pending, failed, messages, notices, enabled, audits, spotlight] = await Promise.all([
    prisma.user.count(),
    prisma.sitting.count(),
    prisma.daySum.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.job.count({ where: { status: "failed" } }),
    prisma.contactMessage.count(),
    prisma.notification.count({ where: { read: false } }),
    sumEnabled(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: true } }),
    prisma.daySum.findFirst({
      where: { weekNumber: 28, kickSum: 16, user: { email: "user@weekline.test" } },
      include: { user: true },
    }),
  ]);
  return (
    <div>
      <PageIntro
        kicker="Office"
        title={spotlight ? "Sample ledger shows 16 at week 28" : "Install metrics"}
        lede={
          spotlight
            ? `${spotlight.user.email} has a filed count of ${spotlight.kickSum} with week ${spotlight.weekNumber} repeated. ${COUNT_LINE}`
            : COUNT_LINE
        }
      />
      <div className="stats">
        <div className="stat"><b>{users}</b>Accounts</div>
        <div className="stat"><b>{sittings}</b>Sittings</div>
        <div className="stat"><b>{sums}</b>Filed day sums</div>
        <div className="stat"><b>{pending}</b>Jobs waiting</div>
        <div className="stat"><b>{failed}</b>Jobs failed</div>
        <div className="stat"><b>{messages}</b>Messages</div>
        <div className="stat"><b>{notices}</b>Unread notices</div>
        <div className="stat"><b>{enabled ? "On" : "Off"}</b>sumEnabled</div>
      </div>
      <form action={processJobs} style={{ marginTop: "1rem" }}>
        <button className="btn" type="submit">
          Run due jobs
        </button>
      </form>
      <p>
        <Link href="/admin/jobs">Open the queue</Link>
      </p>
      <h2>Recent audit</h2>
      <ul>
        {audits.map((row) => (
          <li key={row.id}>
            {formatWhen(row.createdAt)} UTC · {row.action} · {row.detail}
          </li>
        ))}
      </ul>
    </div>
  );
}
