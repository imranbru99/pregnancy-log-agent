import Link from "next/link";
import { CountLine } from "@/components/disclaimer";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      Weekline
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  saved,
  error,
  processed,
  completed,
  failed,
  sent,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  failed?: string;
  sent?: string;
}) {
  if (sent) return <p className="note-ok" role="status">Message stored on this install. Weekline does not send email.</p>;
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "person") return <p className="note-bad" role="alert">Choose a person and a calendar day in YYYY-MM-DD.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields.</p>;
  if (saved === "queued") return <p className="note-ok" role="status">That day already has a KICK_SUM job waiting.</p>;
  if (saved && processed) {
    return (
      <p className="note-ok" role="status">
        Processed {processed}. Completed {completed || "0"}. Failed {failed || "0"}.
      </p>
    );
  }
  if (saved) return <p className="note-ok" role="status">Saved.</p>;
  return null;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="muted">{children}</p>;
}

export function CountBanner() {
  return (
    <>
      <hr className="coral-rule" />
      <CountLine />
    </>
  );
}
