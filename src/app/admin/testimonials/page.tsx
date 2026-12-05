import { Flash, PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro kicker="Quotes" title="Sample desk quotes" lede={`Keep them about the ledger, not about health. ${COUNT_LINE}`} />
      <Flash saved={query.saved} error={query.error} />
      {rows.map((row) => (
        <form action={saveTestimonial} className="fields card" key={row.id} style={{ marginBottom: "0.8rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label>
            Name
            <input name="name" defaultValue={row.name} />
          </label>
          <label>
            Role
            <input name="role" defaultValue={row.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={row.quote} />
          </label>
          <label>
            Sort
            <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={row.published} />
            <span>Published on the home page</span>
          </label>
          <button className="btn" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {rows.map((row) => (
        <form action={deleteTestimonial} key={`del-${row.id}`}>
          <input type="hidden" name="id" value={row.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Remove {row.name}</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete
          </button>
        </form>
      ))}
      <h2>Add a quote</h2>
      <form action={saveTestimonial} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" required />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={rows.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
