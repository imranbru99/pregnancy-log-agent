import { PageIntro } from "@/components/bits";

export const metadata = { title: "Ledger" };

export default function LedgerPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="What is stored"
        title="The ledger is rows, not a reading"
        lede="Weekline keeps accounts, sittings, filed day sums, jobs, notices, and the public journal on this install."
      />
      <h2>Sittings</h2>
      <p>Each sitting stores the person, the week number, the kick count, the calendar day, and an optional note.</p>
      <h2>Day sums</h2>
      <p>
        A day sum exists only after KICK_SUM runs with sumEnabled on. It stores the same calendar day, the repeated week
        number, the added kick count, and how many sittings were included.
      </p>
      <h2>Jobs</h2>
      <p>
        The queue is a table. There is no Redis. Pending rows wait until the office button or <code>npm run jobs</code>{" "}
        picks them up.
      </p>
      <h2>What is not stored</h2>
      <p>
        Weekline does not store a verdict, a target, or a comparison. It does not keep uploads. Messages from the contact
        form stay in the database and are not emailed.
      </p>
    </div>
  );
}
