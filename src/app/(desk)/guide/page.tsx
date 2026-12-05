import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <div className="prose">
      <PageIntro kicker="Guide" title="How to keep the ledger" lede={`${COUNT_LINE} ${BOUNDARY}`} />
      <h2>Log a sitting</h2>
      <p>
        Open New sitting. Choose the week number you were given, type the kick count for that sitting, and set the calendar
        day. Save. The row is stored immediately. A KICK_SUM job is queued for that day.
      </p>
      <h2>Read a day sum</h2>
      <p>
        Day sums show the count the job last wrote, the week number it repeated, and how many sittings were in that filing.
        If you edit a sitting afterward, the page says the sittings have changed and the filed count is still the old one
        until the job runs.
      </p>
      <h2>Week list and calendar</h2>
      <p>
        The week list groups days by the week number you typed. It does not add those days into another total. The calendar
        shows a month. A cell labeled Count is a filed sum. “Logged, not filed” means sittings exist and the job has not
        written them yet.
      </p>
      <h2>sumEnabled</h2>
      <p>
        Admins switch this flag in office settings. On means the job files the sum. Off means the job skips and leaves the
        stored sum unchanged. Your settings page shows which mode this install is using. You cannot flip the flag from a
        household account.
      </p>
      <h2>Export and notices</h2>
      <p>
        CSV downloads the rows as text. Notices, if you leave them on, repeat the filed count and the week number. They do
        not tell you the count is too low or too high.
      </p>
    </div>
  );
}
