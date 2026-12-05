"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f4e4df", color: "#2a2422", padding: "2rem" }}>
        <div style={{ height: 2, background: "#e06a5a", marginBottom: 16 }} />
        <p>The sum is a count, not a health judgment.</p>
        <h1>Weekline needs a moment</h1>
        <p>The page failed before it could render. Nothing on this screen judges a kick count.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
