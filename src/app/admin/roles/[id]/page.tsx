import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field, PageHeader } from "@/components/ui";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { saveRole } from "@/server/admin-actions";
import { can, requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Role" };

export default async function RolePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  const actor = await requireDesk();
  const { id } = await params;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write");
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Access"
        title={labelOf(role.name)}
        lede={editable ? "Saving replaces the permission rows for this role. Admins still pass every check so the studio cannot lock itself out." : "Editors can read these permissions. roles.write is admin-only, so this form is locked."}
      />
      {editable ? (
        <form action={saveRole} className={`${panelClass} grid gap-4`}>
          <input type="hidden" name="id" value={role.id} />
          <Field label="Description">
            <textarea className={`${inputClass} min-h-24`} name="description" defaultValue={role.description} />
          </Field>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-semibold">Permissions</legend>
            {permissions.map((permission) => (
              <label key={permission.id} className="flex items-start gap-2 text-sm">
                <input className="mt-1" type="checkbox" name="permission" value={permission.id} defaultChecked={selected.has(permission.id)} />
                <span>
                  <span className="font-semibold">{permission.name}</span>
                  <span className="block text-muted">{permission.key} — {permission.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <SubmitButton label="Save role" />
        </form>
      ) : (
        <ul className={`${panelClass} grid gap-3`}>
          {permissions.filter((permission) => selected.has(permission.id)).map((permission) => (
            <li key={permission.id}>
              <p className="font-semibold">{permission.name}</p>
              <p className="text-sm text-muted">{permission.key} — {permission.description}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
