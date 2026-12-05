import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { publicBrand, sumEnabled } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [brand, enabled] = await Promise.all([publicBrand(), sumEnabled()]);
  return (
    <div>
      <PageIntro
        kicker="Settings"
        title="Install and the sum flag"
        lede={`When sumEnabled is off, KICK_SUM skips. ${COUNT_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <form action={saveSettings} className="fields">
        <label>
          Company name
          <input name="companyName" defaultValue={brand.companyName} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={brand.supportEmail} />
        </label>
        <label>
          Ledger name
          <input name="ledgerName" defaultValue={brand.ledgerName} />
        </label>
        <label className="check">
          <input name="sumEnabled" type="checkbox" defaultChecked={enabled} />
          <span>sumEnabled — file day sums. Clear this and the job skips.</span>
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
