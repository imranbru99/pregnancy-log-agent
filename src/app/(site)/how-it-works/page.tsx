import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="How it works"
        title="Three steps, then a job"
        lede="You write the week number and the kick count. The queue files the day’s sum when someone runs it."
      />
      <h2>1. Type the week number</h2>
      <p>
        Choose 1 through 42. That is the number you were given. Weekline copies it onto the sitting and, when the job runs,
        onto the day sum. It does not look up a due date or invent a week.
      </p>
      <h2>2. Type one sitting</h2>
      <p>
        A sitting is one kick count on one calendar day. Add another row if you sit again the same day. Notes are yours.
        The form accepts 0 through 500 because the box needs a limit, not because any number in that span is special.
      </p>
      <h2>3. Let KICK_SUM file the day</h2>
      <p>
        Saving a sitting queues a job for that person and that calendar day. An admin can run the queue from the office, or
        anyone with the project can run <code>npm run jobs</code>. The job adds the kick counts and writes one row: the sum,
        the number of sittings, and the week number repeated.
      </p>
      <p>
        If sumEnabled is off, the job still finishes, and it skips the write. The previous filed count stays put.
      </p>
      <p>
        {COUNT_LINE} {BOUNDARY}
      </p>
      <p>
        <Link href="/count">Read what a day count is</Link>
      </p>
    </div>
  );
}
