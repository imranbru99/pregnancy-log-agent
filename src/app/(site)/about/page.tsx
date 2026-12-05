import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="About"
        title="A paper ledger for a number you already have"
        lede="Weekline is desk software for a local install. It stores what you type and files an arithmetic sum."
      />
      <p>
        The blush page and charcoal type are the paper. One coral rule sits under the header. Light and dark paper are a
        display choice, stored in this browser, and they do not change the numbers.
      </p>
      <p>
        A sitting is a week number from 1 to 42 and a kick count for one stretch of counting on one calendar day. If you sit
        three times on the same day, you keep three rows. The KICK_SUM job adds the kick counts and writes one day row that
        repeats the week number.
      </p>
      <p>
        {COUNT_LINE} {BOUNDARY} Share the CSV with whoever you choose. Weekline will not tell you what the figure means.
      </p>
      <p>
        There is no email sender, no checkout, no file upload, and no live model. Accounts, sittings, day sums, jobs, and
        journal notes live in a SQLite file on this install. Imran Ahmed publishes the software.
      </p>
    </div>
  );
}
