import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { panelClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { markAllNotificationsRead } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Alerts" };

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="In-app"
        title="All alerts"
        lede="Notices stay in Cadence. No email is sent."
        action={
          <form action={markAllNotificationsRead}>
            <SubmitButton label="Mark all read" pendingLabel="Updating…" variant="ghost" />
          </form>
        }
      />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className={panelClass}>
            <p className="text-sm text-muted">{formatWhen(row.createdAt)} · {row.user.name} · {row.read ? "Read" : "Unread"}</p>
            <h2 className="font-display text-2xl">{row.title}</h2>
            <p className="mt-2 text-sm">{row.body}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
