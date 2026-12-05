import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { canEditSitting, canViewSitting } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, formatWhen } from "@/lib/format";
import { deleteSitting } from "@/server/sitting-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Sitting" };

export default async function SittingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const sitting = await prisma.sitting.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } } },
  });
  if (!sitting || !canViewSitting(user, sitting.userId)) notFound();
  return (
    <div>
      <PageIntro
        kicker="Sitting"
        title={`${sitting.kickCount} kicks on ${formatDay(sitting.satOn)}`}
        lede={`Week number ${sitting.weekNumber}. ${COUNT_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <dl className="card">
        <div>
          <dt>Person</dt>
          <dd>
            {sitting.user.name} · {sitting.user.email}
          </dd>
        </div>
        <div>
          <dt>Week number</dt>
          <dd>{sitting.weekNumber}</dd>
        </div>
        <div>
          <dt>Kick count</dt>
          <dd>{sitting.kickCount}</dd>
        </div>
        <div>
          <dt>Calendar day</dt>
          <dd>{formatDay(sitting.satOn)}</dd>
        </div>
        <div>
          <dt>Note</dt>
          <dd>{sitting.note || "No note."}</dd>
        </div>
        <div>
          <dt>Saved</dt>
          <dd>{formatWhen(sitting.updatedAt)} UTC</dd>
        </div>
      </dl>
      {canEditSitting(user, sitting.userId) ? (
        <>
          <p>
            <Link className="btn" href={`/sittings/${sitting.id}/edit`}>
              Edit
            </Link>
          </p>
          <form action={deleteSitting} className="fields">
            <input type="hidden" name="id" value={sitting.id} />
            <input type="hidden" name="returnTo" value="/sittings" />
            <label className="check">
              <input type="checkbox" name="confirm" />
              <span>Remove this sitting. The day sum updates only after KICK_SUM runs.</span>
            </label>
            <button className="btn btn-ghost" type="submit">
              Remove sitting
            </button>
          </form>
        </>
      ) : null}
    </div>
  );
}
