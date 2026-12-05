import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Messages" title="Contact form" lede={`Stored here. Not emailed. ${COUNT_LINE}`} />
      <Flash saved={query.saved} />
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Link href={`/admin/contacts/${row.id}`}>{row.subject}</Link> · {row.name} · {formatWhen(row.createdAt)} UTC
          </li>
        ))}
        {!rows.length ? <li>No messages yet.</li> : null}
      </ul>
    </div>
  );
}
