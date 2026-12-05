"use client";

import Link from "next/link";
import { btnGhost, btnPrimary } from "@/components/styles";

export function ErrorState({ reset }: { reset?: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Server error</p>
      <h1 className="mt-2 font-display text-4xl leading-tight">This page could not be finished.</h1>
      <p className="mt-3 text-muted">
        The calendar is still on disk. Try again, or open the server-error page for a stable route back into the studio.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {reset ? (
          <button className={btnPrimary} type="button" onClick={() => reset()}>
            Try again
          </button>
        ) : null}
        <Link className={btnGhost} href="/server-error">
          Server error
        </Link>
        <Link className={btnGhost} href="/">
          Home
        </Link>
      </div>
    </div>
  );
}
