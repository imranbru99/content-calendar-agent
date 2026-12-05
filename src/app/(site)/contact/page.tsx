import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field, PageHeader } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { contactAction } from "@/server/auth-actions";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const brand = await publicBrand();
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Desk" title="Write to the studio" lede={`Messages are stored for ${brand.companyName}. They are not emailed. ${brand.supportEmail} is the published address.`} />
      <form action={contactAction} className={`${panelClass} grid gap-4`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Email"><input className={inputClass} type="email" name="email" required /></Field>
        <Field label="Subject"><input className={inputClass} name="subject" required /></Field>
        <Field label="Message"><textarea className={`${inputClass} min-h-36`} name="message" required /></Field>
        <SubmitButton label="Send message" pendingLabel="Sending…" />
      </form>
    </div>
  );
}
