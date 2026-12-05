import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <hr className="coral-rule" />
      <p className="count-line">{COUNT_LINE}</p>
      <PageIntro
        kicker="Not allowed"
        title="This page is closed to your role."
        lede="Staff cannot edit roles or delete users. Those actions stay with an admin, and the server refuses them even if a form is posted."
      />
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <Link className="btn" href="/dashboard">
          Back to your ledger
        </Link>
        <ThemeToggle />
      </div>
    </main>
  );
}
