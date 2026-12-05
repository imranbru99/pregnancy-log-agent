import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { COUNT_LINE } from "@/lib/constants";
import { sumEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const enabled = await sumEnabled();
  return (
    <div>
      <PageIntro
        kicker="Settings"
        title="Password and filing status"
        lede={`${COUNT_LINE} sumEnabled is ${enabled ? "on, so the job files day sums" : "off, so the job skips and leaves filed sums unchanged"}.`}
      />
      <Flash saved={query.saved} />
      <p className="muted">Theme follows the Dark paper control in the side column. It is stored in this browser only.</p>
      <h2>Password</h2>
      <PasswordForm />
      <p className="muted">Signed in as {user.email}.</p>
    </div>
  );
}
