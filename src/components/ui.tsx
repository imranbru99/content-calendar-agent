"use client";

import Link from "next/link";
import { flashError, flashNotice, jobSummary } from "@/lib/flash";
import { labelOf } from "@/lib/constants";
import { SubmitButton } from "@/components/submit-button";
import { btnDanger, btnGhost, btnPrimary, inputClass, panelClass } from "@/components/styles";

export { btnDanger, btnGhost, btnPrimary, inputClass, panelClass };

const badgeTone: Record<string, string> = {
  idea: "text-muted",
  drafted: "text-info",
  approved: "text-ok",
  posted: "text-ink",
  pending: "text-warn",
  processing: "text-info",
  completed: "text-ok",
  failed: "text-bad",
  ADMIN: "text-ink",
  STAFF: "text-info",
  USER: "text-ok",
  blog: "text-ink",
  email: "text-accent",
  social: "text-info",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full border border-line bg-soft px-2.5 py-1 text-xs font-semibold ${badgeTone[value] ?? "text-ink"}`}>
      {labelOf(value)}
    </span>
  );
}

export function Flash({
  error,
  notice,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const errorText = flashError(error);
  const noticeText = flashNotice(notice);
  const jobs = jobSummary(processed, completed, failed);
  if (!errorText && !noticeText && !jobs) return null;
  return (
    <div className="mb-4 grid gap-2">
      {errorText ? (
        <p role="alert" className="rounded-xl border border-bad/40 bg-soft px-4 py-3 text-sm text-bad">
          {errorText}
        </p>
      ) : null}
      {noticeText ? (
        <p role="status" className="rounded-xl border border-ok/40 bg-soft px-4 py-3 text-sm text-ok">
          {noticeText}
        </p>
      ) : null}
      {jobs ? (
        <p role="status" className="rounded-xl border border-line bg-soft px-4 py-3 text-sm">
          {jobs}
        </p>
      ) : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  action,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p> : null}
        <h1 className="mt-1 font-display text-4xl leading-tight text-ink">{title}</h1>
        {lede ? <p className="mt-2 max-w-3xl text-base text-muted">{lede}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="text-muted">{hint}</span> : null}
    </label>
  );
}

export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-brand" />
      <rect x="6" y="8" width="4" height="16" rx="1" fill="var(--brand-ink)" />
      <rect x="12" y="12" width="4" height="12" rx="1" fill="var(--brand-ink)" opacity="0.85" />
      <rect x="18" y="6" width="4" height="18" rx="1" fill="var(--brand-ink)" />
      <rect x="24" y="14" width="3" height="10" rx="1" fill="var(--brand-ink)" opacity="0.7" />
    </svg>
  );
}

export function EmptyState({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return (
    <div className={`${panelClass} text-sm`}>
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      {href && action ? (
        <Link className={`${btnPrimary} mt-4`} href={href}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function ConfirmDelete({
  action,
  id,
  label,
  hint,
  extra,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
  hint: string;
  extra?: React.ReactNode;
}) {
  return (
    <form action={action} className="grid gap-3">
      {extra}
      <input type="hidden" name="id" value={id} />
      <label className="flex items-start gap-2 text-sm">
        <input className="mt-1" type="checkbox" name="confirm" value="yes" required />
        <span>{hint}</span>
      </label>
      <SubmitButton label={label} pendingLabel="Removing…" variant="danger" />
    </form>
  );
}

export function CheckField({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <div className="text-sm">
      <input type="hidden" name={name} value="no" />
      <label className="flex items-start gap-2">
        <input className="mt-1" type="checkbox" name={name} value="yes" defaultChecked={defaultChecked} />
        <span>{label}</span>
      </label>
    </div>
  );
}
