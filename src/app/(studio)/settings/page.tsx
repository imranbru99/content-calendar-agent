import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { CheckField, Field, PageHeader } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { savePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireUser();
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Preferences"
        title="Draft notices"
        lede="The studio-wide drafter switch lives on the desk. This page only stores your default audience and whether you want an in-app notice when a draft is written."
      />
      <form action={savePreferences} className={`${panelClass} grid max-w-xl gap-4`}>
        <Field label="Default audience" hint="Used when you start a post and have not picked a topic audience yet.">
          <input className={inputClass} name="audienceDefault" defaultValue={actor.audienceDefault} />
        </Field>
        <CheckField name="notifyOnDraft" label="Notify me in the app when a draft is saved" defaultChecked={actor.notifyOnDraft} />
        <SubmitButton label="Save preferences" />
      </form>
    </>
  );
}
