import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { CheckField, Field, PageHeader } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { getSetting } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("settings.write");
  const [companyName, supportEmail, studioName, drafter] = await Promise.all([
    getSetting("companyName", "Cadence"),
    getSetting("supportEmail", "desk@contentcal.test"),
    getSetting("studioName", "North Room"),
    getSetting("drafterEnabled", "true"),
  ]);
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Studio"
        title="Settings"
        lede="drafterEnabled is the feature flag for template drafts. When it is off, POST_DRAFT fails and the planner will not save a generated draft. Hand-written posts still save."
      />
      <form action={saveSettings} className={`${panelClass} grid max-w-xl gap-4`}>
        <Field label="Company name"><input className={inputClass} name="companyName" required defaultValue={companyName} /></Field>
        <Field label="Support email"><input className={inputClass} type="email" name="supportEmail" required defaultValue={supportEmail} /></Field>
        <Field label="Studio name"><input className={inputClass} name="studioName" required defaultValue={studioName} /></Field>
        <CheckField name="drafterEnabled" label="drafterEnabled — fill channel templates into drafted posts" defaultChecked={drafter === "true"} />
        <SubmitButton label="Save settings" />
      </form>
    </>
  );
}
