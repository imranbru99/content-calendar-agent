import type { Metadata } from "next";
import { panelClass, tableClass, tableWrap } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <>
      <PageHeader eyebrow="Trail" title="Audit log" lede="Sign-ins, drafts, status changes, and desk edits. Marking a post posted is recorded as a status change with no network call." />
      <div className={`${panelClass} ${tableWrap}`}>
        <table className={tableClass}>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-2 py-2 font-semibold">When</th>
              <th className="px-2 py-2 font-semibold">Actor</th>
              <th className="px-2 py-2 font-semibold">Action</th>
              <th className="px-2 py-2 font-semibold">Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line align-top last:border-0">
                <td className="px-2 py-3">{formatWhen(row.createdAt)}</td>
                <td className="px-2 py-3">{row.actor?.email ?? "System"}</td>
                <td className="px-2 py-3">{row.action}</td>
                <td className="px-2 py-3 text-muted">{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
