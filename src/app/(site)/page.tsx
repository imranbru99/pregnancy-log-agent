import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { BOUNDARY, COUNT_LINE } from "@/lib/constants";

export default async function HomePage() {
  const quotes = await prisma.testimonial.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });
  return (
    <div className="wrap" style={{ paddingBottom: "2rem" }}>
      <PageIntro
        kicker="Kick ledger"
        title="Type the week. Type the kicks. File the day’s count."
        lede="Weekline keeps a week number you were given, from 1 to 42, beside a kick count for one sitting. The KICK_SUM job adds the sittings on that calendar day and repeats the week number. It stops there."
      />
      <p>{COUNT_LINE}</p>
      <p>{BOUNDARY}</p>
      <ol className="ticks" aria-label="Week numbers 1 through 42, which you type rather than calculate">
        {Array.from({ length: 42 }, (_, index) => (
          <li key={index}>{index + 1}</li>
        ))}
      </ol>
      <div className="grid-3" style={{ marginTop: "1.5rem" }}>
        <article className="card">
          <h2>Week number</h2>
          <p>You enter the number you were given. Weekline does not derive it from a date.</p>
        </article>
        <article className="card">
          <h2>One sitting</h2>
          <p>One row is one kick count for one calendar day. Several sittings can share that day.</p>
        </article>
        <article className="card">
          <h2>Filed sum</h2>
          <p>The job adds those counts. The filed row repeats the week number. The figure is arithmetic.</p>
        </article>
      </div>
      <p style={{ marginTop: "1.2rem" }}>
        <Link className="btn" href="/how-it-works">
          See how filing works
        </Link>
      </p>
      {quotes.length ? (
        <section>
          <h2>Sample desk quotes</h2>
          <p className="muted">These quotes describe the ledger. They are not clinical reviews.</p>
          <div className="grid-2">
            {quotes.map((quote) => (
              <blockquote className="quote" key={quote.id}>
                <p>{quote.quote}</p>
                <p className="muted">
                  {quote.name}, {quote.role}
                </p>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
