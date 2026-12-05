import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { panelClass, tableClass, tableWrap } from "@/components/styles";
import { PageHeader, StatusBadge } from "@/components/ui";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { can, requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.read");
  const users = await prisma.user.findMany({ include: { role: true, _count: { select: { posts: true } } }, orderBy: { name: "asc" } });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Directory"
        title="Users"
        lede="Editors can update accounts. Only an admin can delete one. An admin account cannot be removed while it is the last active admin."
        action={can(actor, "users.write") ? <Link className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" href="/admin/users/new">New user</Link> : null}
      />
      <div className={`${panelClass} ${tableWrap}`}>
        <table className={tableClass}>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-2 py-2 font-semibold">Name</th>
              <th className="px-2 py-2 font-semibold">Role</th>
              <th className="px-2 py-2 font-semibold">Posts</th>
              <th className="px-2 py-2 font-semibold">State</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-line last:border-0">
                <td className="px-2 py-3">
                  <Link className="font-semibold text-brand" href={`/admin/users/${user.id}`}>{user.name}</Link>
                  <p className="text-muted">{user.email}</p>
                </td>
                <td className="px-2 py-3"><StatusBadge value={user.role.name} /> <span className="text-muted">{labelOf(user.role.name)}</span></td>
                <td className="px-2 py-3">{user._count.posts}</td>
                <td className="px-2 py-3">{user.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
