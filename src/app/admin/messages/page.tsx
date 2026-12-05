import type { Metadata } from "next";
import { panelClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requirePermission("messages.read");
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <>
      <PageHeader eyebrow="Contact" title="Messages" lede="Messages from the public form are stored here. They are not forwarded by email." />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className={panelClass}>
            <p className="text-sm text-muted">{formatWhen(row.createdAt)} · {row.email}</p>
            <h2 className="font-display text-2xl">{row.subject}</h2>
            <p className="mt-1 text-sm font-semibold">{row.name}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{row.message}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
