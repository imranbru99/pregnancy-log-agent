import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap">
      <PageIntro
        kicker="Pricing"
        title="Listed prices, no checkout"
        lede="This install does not take payment. The figures below are the published list so an office can see them. Nothing here is a health package."
      />
      <div className="plans">
        {plans.map((plan) => (
          <article className={plan.highlighted ? "plan highlight" : "plan"} key={plan.id}>
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong> <span className="muted">/ {plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
      {!plans.length ? <p>No plans are published yet.</p> : null}
    </div>
  );
}
