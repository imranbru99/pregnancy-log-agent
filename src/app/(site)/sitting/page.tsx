import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "A sitting" };

export default function SittingPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="A sitting"
        title="One count, written once"
        lede="A sitting is the kick count you type for one period of counting on one calendar day, plus the week number you were given."
      />
      <p>
        If you count in the morning and again later, those are two sittings. Weekline does not merge them until the job
        runs, and even then it only adds the numbers. Each original row stays in the ledger so you can see 8, 5, and 3
        rather than only their total.
      </p>
      <p>
        The week number on a sitting is yours. When several sittings share a calendar day, saving a week number writes that
        same number onto the other sittings for that day. The filed sum can then repeat one week number.
      </p>
      <p>{COUNT_LINE} A sitting row is not a grade.</p>
    </div>
  );
}
