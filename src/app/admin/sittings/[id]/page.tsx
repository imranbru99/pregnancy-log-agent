import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, formatWhen } from "@/lib/format";
import { deleteSitting } from "@/server/sitting-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Sitting" };

export default async function AdminSittingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("log.read.all");
  const { id } = await params;
  const query = await searchParams;
  const sitting = await prisma.sitting.findUnique({ where: { id }, include: { user: true } });
  if (!sitting) notFound();
  return (
    <div>
      <PageIntro
        kicker="Sitting"
        title={`${sitting.kickCount} kicks · week ${sitting.weekNumber}`}
        lede={`${sitting.user.email} · ${formatDay(sitting.satOn)}. ${COUNT_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <p>{sitting.note || "No note."}</p>
      <p className="muted">Updated {formatWhen(sitting.updatedAt)} UTC.</p>
      <p>
        <Link className="btn" href={`/admin/sittings/${sitting.id}/edit`}>
          Edit
        </Link>
      </p>
      {actor.permissions.includes("log.write.all") || actor.role === "ADMIN" ? (
        <form action={deleteSitting} className="fields">
          <input type="hidden" name="id" value={sitting.id} />
          <input type="hidden" name="returnTo" value="/admin/sittings" />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Remove this sitting and queue a new day sum.</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Remove sitting
          </button>
        </form>
      ) : null}
    </div>
  );
}
