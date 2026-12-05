import { PageIntro } from "@/components/bits";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "FAQ" };

const ITEMS = [
  ["Does Weekline say a count is too low or too high?", "No. The filed number is a sum of what you typed. The screens say so, and they stop."],
  ["Does it give pregnancy advice?", "No. It does not suggest what to do about a count, and it does not diagnose."],
  ["Where does the week number come from?", "You type the week number you were given, from 1 to 42. Weekline repeats it. It does not calculate one."],
  ["What is a sitting?", "One kick count for one calendar day, plus that week number and an optional note."],
  ["What does the job add?", "Kick counts from the same person on the same calendar day. A second day is a separate sum."],
  ["What happens if sumEnabled is off?", "KICK_SUM skips the write. Existing filed sums stay as they were."],
  ["Who can delete an account or edit a role?", "An admin. Staff server actions refuse both, even if a form is submitted."],
  ["Is there email, checkout, or upload?", "No. Messages stay in SQLite. Plans are a list. Media is a register of paths, not an uploader."],
];

export default function FaqPage() {
  return (
    <div className="wrap prose">
      <PageIntro kicker="FAQ" title="Straight answers about the ledger" lede={`${COUNT_LINE} ${BOUNDARY}`} />
      {ITEMS.map(([question, answer]) => (
        <section key={question}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
    </div>
  );
}
