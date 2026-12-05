import type { Metadata } from "next";
import Link from "next/link";
import { panelClass, tableClass, tableWrap } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageHeader eyebrow="Access" title="Roles" lede="Permissions are rows on the role. Editors can read this list. Only an admin can change it." />
      <div className={`${panelClass} ${tableWrap}`}>
        <table className={tableClass}>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-2 py-2 font-semibold">Role</th>
              <th className="px-2 py-2 font-semibold">People</th>
              <th className="px-2 py-2 font-semibold">Permissions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id} className="border-b border-line last:border-0">
                <td className="px-2 py-3">
                  <Link className="font-semibold text-brand" href={`/admin/roles/${role.id}`}>{labelOf(role.name)}</Link>
                  <p className="text-muted">{role.description}</p>
                </td>
                <td className="px-2 py-3">{role._count.users}</td>
                <td className="px-2 py-3">{role._count.permissions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
