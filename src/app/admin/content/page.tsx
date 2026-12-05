import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { CheckField, ConfirmDelete, Field, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { readLines } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { deletePlan, deleteTestimonial, savePlan, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Content" };

export default async function ContentPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Public site" title="Content" lede="Testimonials and published prices. There is no card checkout." />
      <div className="grid gap-6">
        <section className="grid gap-4">
          <h2 className="font-display text-3xl">Testimonials</h2>
          {quotes.map((quote) => (
            <div key={quote.id} className={`${panelClass} grid gap-4`}>
              <form action={saveTestimonial} className="grid gap-3">
                <input type="hidden" name="id" value={quote.id} />
                <Field label="Name"><input className={inputClass} name="name" defaultValue={quote.name} required /></Field>
                <Field label="Role"><input className={inputClass} name="role" defaultValue={quote.role} required /></Field>
                <Field label="Quote"><textarea className={`${inputClass} min-h-24`} name="quote" defaultValue={quote.quote} required /></Field>
                <Field label="Sort"><input className={inputClass} name="sortOrder" defaultValue={String(quote.sortOrder)} /></Field>
                <CheckField name="published" label="Published" defaultChecked={quote.published} />
                <SubmitButton label="Save testimonial" />
              </form>
              <ConfirmDelete action={deleteTestimonial} id={quote.id} label="Delete testimonial" hint="Remove this quote from the site." />
            </div>
          ))}
          <form action={saveTestimonial} className={`${panelClass} grid gap-3`}>
            <h3 className="font-display text-2xl">Add a testimonial</h3>
            <Field label="Name"><input className={inputClass} name="name" required /></Field>
            <Field label="Role"><input className={inputClass} name="role" required /></Field>
            <Field label="Quote"><textarea className={`${inputClass} min-h-24`} name="quote" required /></Field>
            <Field label="Sort"><input className={inputClass} name="sortOrder" defaultValue="4" /></Field>
            <CheckField name="published" label="Published" defaultChecked />
            <SubmitButton label="Add testimonial" />
          </form>
        </section>
        <section className="grid gap-4">
          <h2 className="font-display text-3xl">Pricing</h2>
          {plans.map((plan) => (
            <div key={plan.id} className={`${panelClass} grid gap-4`}>
              <form action={savePlan} className="grid gap-3">
                <input type="hidden" name="id" value={plan.id} />
                <Field label="Name"><input className={inputClass} name="name" defaultValue={plan.name} required /></Field>
                <Field label="Price" hint="Digits only, such as 18."><input className={inputClass} name="price" defaultValue={plan.price} required /></Field>
                <Field label="Period"><input className={inputClass} name="period" defaultValue={plan.period} required /></Field>
                <Field label="Description"><input className={inputClass} name="description" defaultValue={plan.description} required /></Field>
                <Field label="Features" hint="One per line.">
                  <textarea className={`${inputClass} min-h-28`} name="features" defaultValue={readLines(plan.features).join("\n")} required />
                </Field>
                <Field label="Sort"><input className={inputClass} name="sortOrder" defaultValue={String(plan.sortOrder)} /></Field>
                <CheckField name="highlighted" label="Highlight on the pricing page" defaultChecked={plan.highlighted} />
                <SubmitButton label="Save plan" />
              </form>
              <ConfirmDelete action={deletePlan} id={plan.id} label="Delete plan" hint="Remove this plan from the public prices." />
            </div>
          ))}
          <form action={savePlan} className={`${panelClass} grid gap-3`}>
            <h3 className="font-display text-2xl">Add a plan</h3>
            <Field label="Name"><input className={inputClass} name="name" required /></Field>
            <Field label="Price"><input className={inputClass} name="price" required /></Field>
            <Field label="Period"><input className={inputClass} name="period" defaultValue="month" required /></Field>
            <Field label="Description"><input className={inputClass} name="description" required /></Field>
            <Field label="Features"><textarea className={`${inputClass} min-h-28`} name="features" required /></Field>
            <Field label="Sort"><input className={inputClass} name="sortOrder" defaultValue="4" /></Field>
            <CheckField name="highlighted" label="Highlight" />
            <SubmitButton label="Add plan" />
          </form>
        </section>
      </div>
    </>
  );
}
