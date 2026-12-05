"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import {
  parseBounded,
  textValue,
  validateAddress,
  validatePersonName,
  validatePhone,
} from "@/lib/validators";

export async function saveProfile(formData: FormData) {
  const actor = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  if (validatePersonName(name)) redirect("/profile?error=name");
  if (validatePhone(phone)) redirect("/profile?error=phone");
  if (validateAddress(address)) redirect("/profile?error=address");
  await prisma.user.update({ where: { id: actor.id }, data: { name, phone, address } });
  await writeAudit(actor.id, "profile.update", "User", actor.id, `${actor.email} updated their profile.`);
  redirect("/profile?notice=profile-saved");
}

export async function changePassword(formData: FormData) {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) redirect("/profile?error=password-current");
  if (password.length < 8 || password.length > 72) redirect("/profile?error=password");
  if (password !== confirm) redirect("/profile?error=password-match");
  await prisma.user.update({
    where: { id: actor.id },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  await writeAudit(actor.id, "profile.password", "User", actor.id, `${actor.email} changed their password.`);
  redirect("/profile?notice=password-changed");
}

export async function savePreferences(formData: FormData) {
  const actor = await requireUser();
  const audienceDefault = textValue(formData.get("audienceDefault"));
  const notifyOnDraft = formData.getAll("notifyOnDraft").includes("yes");
  if (audienceDefault && !parseBounded(audienceDefault, 2, 180)) redirect("/settings?error=audience");
  await prisma.user.update({
    where: { id: actor.id },
    data: { audienceDefault, notifyOnDraft },
  });
  await writeAudit(actor.id, "profile.preferences", "User", actor.id, "Updated draft preferences.");
  redirect("/settings?notice=settings-saved");
}

export async function markOwnNotificationsRead() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  redirect("/notifications?notice=notifications-read");
}
