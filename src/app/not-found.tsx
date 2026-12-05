import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">404</p>
      <h1 className="mt-2 font-display text-4xl">That page is not on the calendar.</h1>
      <p className="mt-3 text-muted">Check the address, or go back to the public site.</p>
      <Link className={`${btnPrimary} mt-6`} href="/">Home</Link>
    </div>
  );
}
