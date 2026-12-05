import type { Metadata } from "next";
import Link from "next/link";
import { btnGhost, btnPrimary } from "@/components/styles";

export const metadata: Metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Server error</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">The request did not finish.</h1>
      <p className="mt-4 text-muted">
        Use this page when a screen fails. Segment errors render through error.tsx and link here. There is no /500 route.
      </p>
      <p className="mt-3 text-muted">
        Your posts, topics, and the draft queue stay in the database. Retry the page you wanted, or return home.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/dashboard">Open the calendar</Link>
        <Link className={btnGhost} href="/">Home</Link>
      </div>
    </div>
  );
}
