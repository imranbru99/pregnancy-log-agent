import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Terms"
        title="Use the ledger as a ledger"
        lede="By signing in you agree to treat Weekline as storage and arithmetic for numbers you type."
      />
      <p>
        You are responsible for the week number and kick counts you enter. Weekline repeats and adds them. {COUNT_LINE}{" "}
        {BOUNDARY}
      </p>
      <p>
        Do not use the desk to harass another person or to break into an account that is not yours. Admins may deactivate
        an account. Staff cannot delete users or edit roles.
      </p>
      <p>
        Listed prices are not an offer to take payment on this install. There is no checkout. The software is provided as
        a local desk tool without a warranty that a number means anything beyond the sum of the sittings you saved.
      </p>
    </div>
  );
}
