import { PageIntro } from "@/components/bits";
import { SittingForm } from "@/components/forms";
import { activePeople, canWriteAllLogs } from "@/lib/access";
import { COUNT_LINE } from "@/lib/constants";
import { requireUser } from "@/server/session";

export const metadata = { title: "New sitting" };

export default async function NewSittingPage() {
  const user = await requireUser();
  const choose = canWriteAllLogs(user);
  const people = choose ? await activePeople() : [];
  return (
    <div>
      <PageIntro
        kicker="New sitting"
        title="Log one kick count"
        lede={`Type the week number you were given and the kick count for this sitting. ${COUNT_LINE}`}
      />
      <SittingForm canChoosePerson={choose} people={people} userId={user.id} returnTo="/sittings" />
    </div>
  );
}
