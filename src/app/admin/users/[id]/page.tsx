import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { panelClass } from "@/components/styles";
import { ConfirmDelete, PageHeader } from "@/components/ui";
import { UserForm } from "@/components/user-form";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deleteUser } from "@/server/admin-actions";
import { can, requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "User" };

export default async function UserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const locked = actor.role !== "ADMIN" && user.role.name === "ADMIN";
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={user.email} title={user.name} lede={locked ? "Editors can see an admin account. They cannot change it." : "Role changes and deletion are limited by the permissions on your role."} />
      {can(actor, "users.write") && !locked ? (
        <div className={`${panelClass} max-w-xl`}>
          <UserForm actor={actor} roles={roles} user={user} />
        </div>
      ) : (
        <div className={panelClass}>
          <p>{user.email}</p>
          <p className="mt-2 text-sm text-muted">{user.role.name} · {user.active ? "Active" : "Inactive"}</p>
        </div>
      )}
      {can(actor, "users.delete") ? (
        <div className={`${panelClass} mt-4 max-w-xl`}>
          <h2 className="font-display text-2xl">Delete account</h2>
          <p className="mt-2 text-sm text-muted">Posts and topics must be moved first. Editors never see this form.</p>
          <div className="mt-3">
            <ConfirmDelete action={deleteUser} id={user.id} label="Delete user" hint="Delete this account. This cannot be undone." />
          </div>
        </div>
      ) : (
        <p className="mt-4 max-w-xl text-sm text-muted">Your role does not include users.delete, so this account cannot be removed from here.</p>
      )}
    </>
  );
}
