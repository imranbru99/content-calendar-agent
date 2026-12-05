import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatPrice, readLines } from "@/lib/format";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Prices</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">Published plans, no checkout</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        These figures are the prices we publish. This demo does not charge a card. Every seeded account can use the calendar.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={`${panelClass} flex flex-col ${plan.highlighted ? "ring-2 ring-brand" : ""}`}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-2 font-display text-4xl">{formatPrice(plan.price)}<span className="text-base text-muted"> / {plan.period}</span></p>
            <p className="mt-3 text-sm text-muted">{plan.description}</p>
            <ul className="mt-4 grid flex-1 gap-2 text-sm">
              {readLines(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <Link className={`${btnPrimary} mt-6`} href="/contact">Ask about {plan.name}</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
