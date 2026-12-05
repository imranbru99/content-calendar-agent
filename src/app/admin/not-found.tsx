import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export default function SegmentNotFound() {
  return (
    <div className="mx-auto max-w-xl py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">404</p>
      <h1 className="mt-2 font-display text-4xl">That page is not on this calendar.</h1>
      <p className="mt-3 text-muted">The address may be wrong, or the record belongs to another creator.</p>
      <Link className={`${btnPrimary} mt-6`} href="/">Home</Link>
    </div>
  );
}
