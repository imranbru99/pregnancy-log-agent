import { PageIntro } from "@/components/bits";

export const metadata = { title: "Features" };

const FEATURES = [
  ["Week field", "A whole number from 1 to 42 that you type. The field does not compute a week from a calendar."],
  ["Sitting row", "One kick count, one calendar day, and an optional note. The count is what you entered."],
  ["KICK_SUM job", "Adds the kick counts for that person on that calendar day and repeats the week number."],
  ["sumEnabled", "When the flag is off, the job skips. Stored day sums stay as they were last filed."],
  ["Day sums", "Each filed row shows the count, the week number, and how many sittings were included."],
  ["Week list", "Days grouped by the week number you typed. Weeks you have not used simply do not appear."],
  ["Calendar", "A month grid. A cell shows a filed count when the job has written one."],
  ["CSV", "Sittings and day sums download as comma-separated text. The file repeats that the sum is a count."],
  ["Notices", "Optional notes when a count is filed. They repeat the number. They do not rank it."],
  ["Roles", "Admin, staff, and household. Staff cannot edit roles or delete users."],
  ["Office", "Accounts, audit, jobs, journal, messages, quotes, plans, and a media register."],
  ["Paper", "Blush in the light theme, charcoal type, one coral rule, and a dark paper toggle."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap">
      <PageIntro
        kicker="Features"
        title="What the desk actually keeps"
        lede="Every feature is a place to store or add numbers you typed. None of them interpret a kick count."
      />
      <div className="grid-2">
        {FEATURES.map(([title, body]) => (
          <article className="card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
