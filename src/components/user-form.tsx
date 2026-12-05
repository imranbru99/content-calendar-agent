import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { CheckField, Field } from "@/components/ui";
import { APP_ROLES, labelOf } from "@/lib/constants";
import type { SessionUser } from "@/lib/types";
import { saveUser } from "@/server/admin-actions";

type UserRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  audienceDefault: string;
  active: boolean;
  role: { name: string };
};

export function UserForm({
  actor,
  user,
  roles,
}: {
  actor: SessionUser;
  user?: UserRecord;
  roles: { id: string; name: string }[];
}) {
  const staffLocked = actor.role !== "ADMIN";
  const roleOptions = roles.filter((role) => (staffLocked ? role.name !== "ADMIN" : true));
  return (
    <form action={saveUser} className="grid gap-4">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <Field label="Name"><input className={inputClass} name="name" required defaultValue={user?.name ?? ""} /></Field>
      <Field label="Email"><input className={inputClass} type="email" name="email" required defaultValue={user?.email ?? ""} /></Field>
      <Field label="Phone"><input className={inputClass} name="phone" defaultValue={user?.phone ?? ""} /></Field>
      <Field label="Address"><input className={inputClass} name="address" defaultValue={user?.address ?? ""} /></Field>
      <Field label="Default audience"><input className={inputClass} name="audienceDefault" defaultValue={user?.audienceDefault ?? ""} /></Field>
      <Field label="Role" hint={staffLocked ? "Editors can assign creator or editor. They cannot assign admin or edit an admin." : "Admins can assign any role except changing their own."}>
        <select className={inputClass} name="role" defaultValue={user?.role.name ?? "USER"}>
          {(roleOptions.length ? roleOptions : roles).map((role) => (
            <option key={role.id} value={role.name}>{labelOf(role.name)}</option>
          ))}
        </select>
      </Field>
      <Field label={user ? "New password" : "Password"} hint={user ? "Leave blank to keep the current password." : "8 to 72 characters."}>
        <input className={inputClass} type="password" name="password" autoComplete="new-password" required={!user} />
      </Field>
      <CheckField name="active" label="Account is active" defaultChecked={user?.active ?? true} />
      <p className="text-xs text-muted">Roles on file: {APP_ROLES.map((role) => labelOf(role)).join(", ")}.</p>
      <SubmitButton label={user ? "Save user" : "Create user"} />
    </form>
  );
}
