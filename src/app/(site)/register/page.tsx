import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { registerAction } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <QueryFlash searchParams={searchParams} />
      <h1 className="font-display text-4xl">Create a creator account</h1>
      <p className="mt-2 text-sm text-muted">Registration always assigns the creator role. An admin can change it later.</p>
      <form action={registerAction} className={`${panelClass} mt-6 grid gap-4`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Email"><input className={inputClass} type="email" name="email" required /></Field>
        <Field label="Password" hint="8 to 72 characters."><input className={inputClass} type="password" name="password" required /></Field>
        <Field label="Confirm password"><input className={inputClass} type="password" name="confirm" required /></Field>
        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link className="font-semibold text-brand" href="/login">Sign in</Link>
      </p>
    </div>
  );
}
