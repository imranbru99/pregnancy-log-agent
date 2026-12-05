import { PageIntro } from "@/components/bits";
import { SittingForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New sitting" };

export default async function AdminNewSittingPage() {
  const actor = await requirePermission("log.write.all");
  const people = await activePeople();
  return (
    <div>
      <PageIntro kicker="New sitting" title="Add a sitting for someone" lede={COUNT_LINE} />
      <SittingForm canChoosePerson people={people} userId={actor.id} returnTo="/admin/sittings" />
    </div>
  );
}
