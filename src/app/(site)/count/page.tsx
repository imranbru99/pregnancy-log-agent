import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "A day count" };

export default function CountPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="A day count"
        title="The sum is addition"
        lede="KICK_SUM adds the kick counts logged for one person on one calendar day and repeats the week number."
      />
      <p>
        Three sittings of 8, 5, and 3 on the same day file as 16. A later day with one sitting of 4 files as 4. Those are
        separate days. Weekline does not add the days together into a score, and it does not compare 16 with 4.
      </p>
      <p>
        The week number on the filed row is the week number stored on that day’s sittings. It is repeated, not calculated.
        If you change a sitting, the old filed count stays until the job runs again.
      </p>
      <p>
        {COUNT_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
