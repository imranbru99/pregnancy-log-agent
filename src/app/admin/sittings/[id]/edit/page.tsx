import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { SittingForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { toDateInput } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit sitting" };

export default async function AdminEditSittingPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("log.write.all");
  const { id } = await params;
  const sitting = await prisma.sitting.findUnique({ where: { id } });
  if (!sitting) notFound();
  const people = await activePeople();
  return (
    <div>
      <PageIntro kicker="Edit sitting" title="Update this row" lede={COUNT_LINE} />
      <SittingForm
        id={sitting.id}
        weekNumber={sitting.weekNumber}
        kickCount={sitting.kickCount}
        satOn={toDateInput(sitting.satOn)}
        note={sitting.note}
        userId={sitting.userId}
        people={people}
        canChoosePerson
        returnTo="/admin/sittings"
      />
    </div>
  );
}
