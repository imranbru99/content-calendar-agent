import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export const metadata: Metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">403</p>
      <h1 className="mt-2 font-display text-4xl">Your role cannot open that.</h1>
      <p className="mt-3 text-muted">
        Creators stay on their own calendar. Editors cannot change role permissions or delete users. Admins can do both.
      </p>
      <Link className={`${btnPrimary} mt-6`} href="/dashboard">Back to the calendar</Link>
    </div>
  );
}
