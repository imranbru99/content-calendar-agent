import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field, PageHeader } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { changePassword, saveProfile } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireUser();
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Account" title="Profile" lede="Name and contact details stay on your Cadence account. They are not sent to a channel." />
      <div className="grid gap-4 lg:grid-cols-2">
        <form action={saveProfile} className={`${panelClass} grid gap-4`}>
          <Field label="Name"><input className={inputClass} name="name" required defaultValue={actor.name} /></Field>
          <Field label="Phone"><input className={inputClass} name="phone" defaultValue={actor.phone} /></Field>
          <Field label="Address"><input className={inputClass} name="address" defaultValue={actor.address} /></Field>
          <SubmitButton label="Save profile" />
        </form>
        <form action={changePassword} className={`${panelClass} grid gap-4`}>
          <h2 className="font-display text-2xl">Password</h2>
          <Field label="Current password"><input className={inputClass} type="password" name="current" required /></Field>
          <Field label="New password"><input className={inputClass} type="password" name="password" required /></Field>
          <Field label="Confirm"><input className={inputClass} type="password" name="confirm" required /></Field>
          <SubmitButton label="Change password" variant="ghost" />
        </form>
      </div>
    </>
  );
}
