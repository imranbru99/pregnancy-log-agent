import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap prose">
      <PageIntro kicker="Disclaimer" title="A count is only a count" lede={COUNT_LINE} />
      <p>
        Weekline files the sum of kick counts you entered for a calendar day and repeats the week number you entered. That
        is the whole calculation.
      </p>
      <p>{BOUNDARY}</p>
      <p>
        A missing page, a failed job, or an empty day is a software state. It is not a comment on a person. If you want
        someone to read your notes, hand them the CSV. Weekline will not read them for you.
      </p>
    </div>
  );
}
