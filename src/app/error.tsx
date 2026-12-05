"use client";

import { COUNT_LINE } from "@/lib/constants";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap" style={{ padding: "2rem 0" }}>
      <hr className="coral-rule" />
      <p className="count-line">{COUNT_LINE}</p>
      <p className="kicker">Ledger</p>
      <h1>This page did not open</h1>
      <p>The desk hit a problem while drawing this view. A failed page is a software problem. It is not a statement about a count.</p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
