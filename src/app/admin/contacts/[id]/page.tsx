import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("messages.read");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.contactMessage.findUnique({ where: { id } });
  if (!row) notFound();
  return (
    <div className="prose">
      <PageIntro kicker={row.email} title={row.subject} lede={COUNT_LINE} />
      <Flash error={query.error} />
      <p>From {row.name} · {formatWhen(row.createdAt)} UTC</p>
      <p>{row.message}</p>
      <form action={deleteMessage} className="fields">
        <input type="hidden" name="id" value={row.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this message from the install.</span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete message
        </button>
      </form>
    </div>
  );
}
