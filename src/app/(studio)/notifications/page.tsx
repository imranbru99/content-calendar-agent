import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { panelClass } from "@/components/styles";
import { EmptyState, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { markOwnNotificationsRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Alerts" };

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireUser();
  const rows = await prisma.notification.findMany({ where: { userId: actor.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="In-app"
        title="Alerts"
        lede="Draft notices stay here. Cadence does not send email."
        action={
          <form action={markOwnNotificationsRead}>
            <SubmitButton label="Mark all read" pendingLabel="Updating…" variant="ghost" />
          </form>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No alerts" body="A notice appears when the drafter saves a post and your preference is on." />
      ) : (
        <ul className="grid gap-3">
          {rows.map((row) => (
            <li key={row.id} className={panelClass}>
              <p className="text-sm text-muted">{formatWhen(row.createdAt)} · {row.read ? "Read" : "Unread"}</p>
              <h2 className="font-display text-2xl">{row.title}</h2>
              <p className="mt-2 text-sm">{row.body}</p>
              {row.postId ? <Link className="mt-2 inline-block text-sm font-semibold text-brand" href={`/posts/${row.postId}`}>Open post</Link> : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
