import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Privacy"
        title="What this install keeps about you"
        lede="Weekline stores the ledger on this machine’s SQLite file. It does not sell data, and it does not send mail."
      />
      <p>
        An account holds a name, email, optional phone and address, a password hash, a role, and whether you want a notice
        when a count is filed. A sitting holds the week number, kick count, calendar day, and note you typed. A day sum holds
        the filed total and the repeated week number.
      </p>
      <p>
        Sign-in uses an httpOnly cookie with an HS256 JWT. The password itself is not stored. Staff can read ledgers when
        their role includes that permission. Household accounts see their own rows.
      </p>
      <p>
        Contact messages stay in the database for the office to read. {COUNT_LINE} The privacy page does not turn a count
        into a health record interpretation. You can export your rows as CSV and ask an admin to delete an account.
      </p>
    </div>
  );
}
