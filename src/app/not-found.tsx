import Link from "next/link";
import { COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <hr className="coral-rule" />
      <p className="count-line">{COUNT_LINE}</p>
      <h1>That page is not on this install</h1>
      <p>The address does not match a Weekline screen. A missing page is not a statement about a count.</p>
      <Link className="btn" href="/">
        Home
      </Link>
    </main>
  );
}
