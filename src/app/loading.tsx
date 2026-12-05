import { COUNT_LINE } from "@/lib/constants";

export default function Loading() {
  return (
    <main id="main" className="wrap" style={{ padding: "2rem 0" }}>
      <hr className="coral-rule" />
      <p className="count-line">{COUNT_LINE}</p>
      <p>Opening the ledger…</p>
    </main>
  );
}
