import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { btnPrimary, panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatPrice, readLines } from "@/lib/format";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";

const steps = [
  {
    title: "Find the empty weekday",
    body: "The planner looks at one channel and skips Saturday and Sunday. The first weekday with no post on that channel is the slot it offers.",
  },
  {
    title: "Fill the channel template",
    body: "The draft is the channel's own template with the topic, the audience, and the channel name written in. It is not a call to a paid model.",
  },
  {
    title: "Mark posted when you publish",
    body: "When the piece is live on your blog, letter, or social account, set the status to posted. Cadence records that and stops there.",
  },
];

export default async function HomePage() {
  const brand = await publicBrand();
  const [testimonials, plans] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: brand.companyName,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          description: "Weekday content calendar that drafts from a topic, audience, and channel template without posting to a network.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Content calendar</p>
          <h1 className="mt-3 font-display text-5xl leading-[1.05] text-ink sm:text-6xl">
            The next empty weekday, already drafted.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            {brand.companyName} keeps a creator&apos;s blog, email, and social slots on one weekday grid. Pick a topic and a channel. The planner names the open day and writes the draft from that channel&apos;s template.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className={btnPrimary} href="/register">Start a calendar</Link>
            <Link className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold" href="/features">See how drafting works</Link>
          </div>
        </div>
        <div className={panelClass} aria-hidden="true">
          <p className="text-sm font-semibold text-accent">Week of 7 Dec 2026 · UTC</p>
          <ul className="mt-4 grid gap-2">
            {[
              ["Mon 7", "Monday letter", "Drafted"],
              ["Tue 8", "Studio blog", "Approved"],
              ["Wed 9", "Caption card", "Idea"],
              ["Thu 10", "LinkedIn note", "Drafted"],
              ["Fri 11", "Studio blog", "Idea"],
            ].map(([day, channel, status]) => (
              <li key={day} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg px-3 py-2 text-sm">
                <span className="font-semibold">{day}</span>
                <span className="text-muted">{channel}</span>
                <span>{status}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">Empty cells stay empty until you draft them. Nothing in this grid leaves the app.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-8 md:grid-cols-3">
        {steps.map((step) => (
          <article key={step.title} className={panelClass}>
            <h2 className="font-display text-2xl">{step.title}</h2>
            <p className="mt-2 text-sm text-muted">{step.body}</p>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-4xl">Who uses the desk</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <article className={panelClass}>
            <h3 className="font-display text-2xl">Creators</h3>
            <p className="mt-2 text-sm text-muted">Plan their own posts, request a draft, and mark a piece posted after they publish it themselves.</p>
          </article>
          <article className={panelClass}>
            <h3 className="font-display text-2xl">Editors</h3>
            <p className="mt-2 text-sm text-muted">See every calendar, edit channels and topics, and run the draft queue. They cannot change role permissions or delete accounts.</p>
          </article>
          <article className={panelClass}>
            <h3 className="font-display text-2xl">Admins</h3>
            <p className="mt-2 text-sm text-muted">Hold the drafter flag, the audit log, user deletion, and the permission map for each role.</p>
          </article>
        </div>
      </section>
      {testimonials.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <h2 className="font-display text-4xl">From studios using the weekday rule</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <blockquote key={item.id} className={panelClass}>
                <p className="text-base leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
                <footer className="mt-4 text-sm text-muted">{item.name}, {item.role}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}
      {plans.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl">Published prices</h2>
            <Link className="text-sm font-semibold text-brand" href="/pricing">Full pricing</Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.id} className={`${panelClass} ${plan.highlighted ? "ring-2 ring-brand" : ""}`}>
                <h3 className="font-display text-2xl">{plan.name}</h3>
                <p className="mt-2 font-display text-4xl">{formatPrice(plan.price)}<span className="text-base text-muted">/{plan.period}</span></p>
                <p className="mt-2 text-sm text-muted">{plan.description}</p>
                <ul className="mt-3 grid gap-1 text-sm">
                  {readLines(plan.features).slice(0, 4).map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
