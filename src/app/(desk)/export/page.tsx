import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { requireUser } from "@/server/session";

export const metadata = { title: "Export" };

export default async function ExportPage() {
  await requireUser();
  return (
    <div className="prose">
      <PageIntro
        kicker="Export"
        title="Download the ledger as CSV"
        lede={`Two files: sittings, and filed day sums. ${COUNT_LINE}`}
      />
      <p>Household accounts receive their own rows. Office roles with export permission receive every ledger.</p>
      <p>
        <Link className="btn" href="/api/sittings/export">
          Sittings CSV
        </Link>{" "}
        <Link className="btn btn-ghost" href="/api/days/export">
          Day sums CSV
        </Link>
      </p>
      <p>Columns include the calendar day, the week number, the count, and a statement that the sum is a count.</p>
    </div>
  );
}
