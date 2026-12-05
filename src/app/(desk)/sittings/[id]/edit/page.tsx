import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { SittingForm } from "@/components/forms";
import { activePeople, canEditSitting, canViewSitting, canWriteAllLogs } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { toDateInput } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit sitting" };

export default async function EditSittingPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const sitting = await prisma.sitting.findUnique({ where: { id } });
  if (!sitting || !canViewSitting(user, sitting.userId)) notFound();
  if (!canEditSitting(user, sitting.userId)) notFound();
  const choose = canWriteAllLogs(user);
  const people = choose ? await activePeople() : [];
  return (
    <div>
      <PageIntro kicker="Edit sitting" title="Change this row" lede={COUNT_LINE} />
      <SittingForm
        id={sitting.id}
        weekNumber={sitting.weekNumber}
        kickCount={sitting.kickCount}
        satOn={toDateInput(sitting.satOn)}
        note={sitting.note}
        userId={sitting.userId}
        people={people}
        canChoosePerson={choose}
        returnTo="/sittings"
      />
    </div>
  );
}
