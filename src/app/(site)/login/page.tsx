import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { loginAction } from "@/server/auth-actions";
import { firstQuery } from "@/lib/validators";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const nextPath = firstQuery(query.next) || "";
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <QueryFlash searchParams={searchParams} />
      <h1 className="font-display text-4xl">Sign in</h1>
      <p className="mt-2 text-sm text-muted">Seeded studio accounts are listed below so a reviewer can open each role.</p>
      <form action={loginAction} className={`${panelClass} mt-6 grid gap-4`}>
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email"><input className={inputClass} type="email" name="email" autoComplete="username" required /></Field>
        <Field label="Password"><input className={inputClass} type="password" name="password" autoComplete="current-password" required /></Field>
        <SubmitButton label="Sign in" pendingLabel="Signing in…" />
      </form>
      <ul className="mt-6 grid gap-2 text-sm text-muted">
        <li>Admin · admin@contentcal.test · Admin12345!</li>
        <li>Editor · staff@contentcal.test · Staff12345!</li>
        <li>Creator · user@contentcal.test · User12345!</li>
      </ul>
      <p className="mt-4 text-sm">
        New creator? <Link className="font-semibold text-brand" href="/register">Register</Link>
      </p>
    </div>
  );
}
