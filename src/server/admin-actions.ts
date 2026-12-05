"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { APP_ROLES } from "@/lib/constants";
import { requirePermission } from "@/server/session";
import {
  checkedYes,
  isOneOf,
  parseBounded,
  parseSort,
  textValue,
  validateAddress,
  validateEmail,
  validatePassword,
  validatePersonName,
  validatePhone,
  validateSlug,
  validateMediaPath,
} from "@/lib/validators";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function runDueJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.run",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  redirect(
    `/admin/jobs?notice=jobs-ran&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`,
  );
}

export async function saveUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/users/${id}` : "/admin/users/new";
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const roleName = textValue(formData.get("role"));
  const password = String(formData.get("password") || "");
  const active = formData.getAll("active").includes("yes");
  const audienceDefault = textValue(formData.get("audienceDefault"));
  if (validatePersonName(name)) fail(base, "name");
  if (validateEmail(email)) fail(base, "email");
  if (validatePhone(phone)) fail(base, "phone");
  if (validateAddress(address)) fail(base, "address");
  if (!isOneOf(roleName, APP_ROLES)) fail(base, "user-role");
  if (audienceDefault && !parseBounded(audienceDefault, 2, 180)) fail(base, "audience");

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) fail(base, "user-role");

  if (actor.role !== "ADMIN") {
    if (roleName === "ADMIN") fail(base, "user-role");
  }

  const existing = id ? await prisma.user.findUnique({ where: { id }, include: { role: true } }) : null;
  if (id && !existing) fail("/admin/users", "user-missing");
  if (existing && actor.role !== "ADMIN" && existing.role.name === "ADMIN") fail(base, "user-admin");
  if (existing && existing.id === actor.id && (!active || roleName !== actor.role)) fail(base, "user-self");

  if (existing?.role.name === "ADMIN" && (!active || roleName !== "ADMIN")) {
    const otherAdmins = await prisma.user.count({
      where: { active: true, role: { name: "ADMIN" }, NOT: { id: existing.id } },
    });
    if (otherAdmins === 0) fail(base, "user-last-admin");
  }

  const clash = await prisma.user.findFirst({ where: { email, NOT: id ? { id } : undefined } });
  if (clash) fail(base, "taken");
  if (!existing && validatePassword(password)) fail(base, "password");
  if (existing && password && validatePassword(password)) fail(base, "password");

  const data = {
    name,
    email,
    phone,
    address,
    audienceDefault,
    active,
    roleId: role.id,
    ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
  };

  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data });
    await writeAudit(actor.id, "users.update", "User", existing.id, `Updated ${email}.`);
    redirect(`/admin/users/${existing.id}?notice=user-saved`);
  }
  const created = await prisma.user.create({
    data: { ...data, passwordHash: await bcrypt.hash(password, 10) },
  });
  await writeAudit(actor.id, "users.create", "User", created.id, `Created ${email} as ${roleName}.`);
  redirect(`/admin/users/${created.id}?notice=user-saved`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/users/${id}`, "confirm");
  if (id === actor.id) fail(`/admin/users/${id}`, "user-self");
  const existing = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { posts: true, topics: true } } },
  });
  if (!existing) fail("/admin/users", "user-missing");
  if (existing.role.name === "ADMIN") {
    const otherAdmins = await prisma.user.count({
      where: { active: true, role: { name: "ADMIN" }, NOT: { id } },
    });
    if (otherAdmins === 0) fail(`/admin/users/${id}`, "user-last-admin");
  }
  if (existing._count.posts > 0 || existing._count.topics > 0) fail(`/admin/users/${id}`, "user-has-records");
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "users.delete", "User", id, `Deleted ${existing.email}.`);
  redirect("/admin/users?notice=deleted");
}

export async function saveRole(formData: FormData) {
  const actor = await requirePermission("roles.write");
  const id = textValue(formData.get("id"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) fail("/admin/roles", "role-missing");
  const description = textValue(formData.get("description"));
  if (!parseBounded(description, 8, 400)) fail(`/admin/roles/${id}`, "note");
  const selected = formData.getAll("permission").filter((value): value is string => typeof value === "string");
  const known = await prisma.permission.findMany({ where: { id: { in: selected } } });
  await prisma.$transaction([
    prisma.role.update({ where: { id }, data: { description } }),
    prisma.rolePermission.deleteMany({ where: { roleId: id } }),
    ...(known.length
      ? [prisma.rolePermission.createMany({ data: known.map((permission) => ({ roleId: id, permissionId: permission.id })) })]
      : []),
  ]);
  await writeAudit(actor.id, "roles.update", "Role", id, `Updated ${role.name} permissions (${known.length}).`);
  redirect(`/admin/roles/${id}?notice=role-saved`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = textValue(formData.get("companyName"));
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const studioName = textValue(formData.get("studioName"));
  const drafter = formData.getAll("drafterEnabled").includes("yes") ? "true" : "false";
  if (!parseBounded(companyName, 2, 60)) fail("/admin/settings", "setting");
  if (validateEmail(supportEmail)) fail("/admin/settings", "email");
  if (!parseBounded(studioName, 2, 80)) fail("/admin/settings", "setting");
  const entries = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["studioName", studioName],
    ["drafterEnabled", drafter],
  ] as const;
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `drafterEnabled=${drafter}.`);
  redirect("/admin/settings?notice=desk-settings-saved");
}

export async function saveBlog(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/blog/${id}` : "/admin/blog/new";
  const title = textValue(formData.get("title"));
  const slug = textValue(formData.get("slug")).toLowerCase();
  const excerpt = textValue(formData.get("excerpt"));
  const content = textValue(formData.get("content"));
  const authorName = textValue(formData.get("authorName"));
  const published = formData.getAll("published").includes("yes");
  if (!parseBounded(title, 4, 140)) fail(base, "title");
  if (validateSlug(slug)) fail(base, "slug");
  if (!parseBounded(excerpt, 20, 280)) fail(base, "excerpt");
  if (!parseBounded(content, 40, 20000)) fail(base, "content");
  if (validatePersonName(authorName)) fail(base, "name");
  const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) fail(base, "slug-taken");
  const data = { title, slug, excerpt, content, authorName, published };
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) fail("/admin/blog", "fields");
    await prisma.blogPost.update({ where: { id }, data });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated ${title}.`);
    redirect(`/admin/blog/${id}?notice=saved`);
  }
  const created = await prisma.blogPost.create({ data });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created ${title}.`);
  redirect(`/admin/blog/${created.id}?notice=created`);
}

export async function deleteBlog(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/blog/${id}`, "confirm");
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) fail("/admin/blog", "fields");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Deleted ${existing.title}.`);
  redirect("/admin/blog?notice=deleted");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const role = textValue(formData.get("role"));
  const quote = textValue(formData.get("quote"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const published = formData.getAll("published").includes("yes");
  if (validatePersonName(name)) fail("/admin/content", "name");
  if (!parseBounded(role, 2, 80)) fail("/admin/content", "fields");
  if (!parseBounded(quote, 20, 400)) fail("/admin/content", "quote");
  if (sortOrder === null) fail("/admin/content", "sort-order");
  const data = { name, role, quote, sortOrder, published };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    await writeAudit(actor.id, "content.testimonial", "Testimonial", id, `Updated testimonial from ${name}.`);
  } else {
    const created = await prisma.testimonial.create({ data });
    await writeAudit(actor.id, "content.testimonial", "Testimonial", created.id, `Added testimonial from ${name}.`);
  }
  redirect("/admin/content?notice=saved");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail("/admin/content", "confirm");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "content.testimonial.delete", "Testimonial", id, "Deleted a testimonial.");
  redirect("/admin/content?notice=deleted");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const price = textValue(formData.get("price"));
  const period = textValue(formData.get("period"));
  const description = textValue(formData.get("description"));
  const features = textValue(formData.get("features"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const highlighted = formData.getAll("highlighted").includes("yes");
  if (!parseBounded(name, 2, 40)) fail("/admin/content", "name");
  if (!/^\d+(\.\d{1,2})?$/.test(price)) fail("/admin/content", "price");
  if (!parseBounded(period, 2, 40)) fail("/admin/content", "fields");
  if (!parseBounded(description, 10, 240)) fail("/admin/content", "fields");
  if (features.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).length === 0) fail("/admin/content", "features");
  if (features.length > 2000) fail("/admin/content", "features");
  if (sortOrder === null) fail("/admin/content", "sort-order");
  const data = { name, price, period, description, features, sortOrder, highlighted };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
  } else {
    await prisma.pricingPlan.create({ data });
  }
  await writeAudit(actor.id, "content.plan", "PricingPlan", id || null, `Saved plan ${name}.`);
  redirect("/admin/content?notice=saved");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail("/admin/content", "confirm");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "content.plan.delete", "PricingPlan", id, "Deleted a pricing plan.");
  redirect("/admin/content?notice=deleted");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const path = textValue(formData.get("path"));
  const mime = textValue(formData.get("mime"));
  const note = textValue(formData.get("note"));
  if (!parseBounded(name, 2, 80)) fail("/admin/media", "media");
  if (!validateMediaPath(path)) fail("/admin/media", "path");
  if (!parseBounded(mime, 3, 80)) fail("/admin/media", "media");
  if (note.length > 240) fail("/admin/media", "note");
  const data = { name, path, mime, note };
  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data });
  } else {
    await prisma.mediaAsset.create({ data });
  }
  await writeAudit(actor.id, "media.save", "MediaAsset", id || null, `Saved media ${name}.`);
  redirect("/admin/media?notice=saved");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail("/admin/media", "confirm");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Deleted a media path.");
  redirect("/admin/media?notice=deleted");
}

export async function markAllNotificationsRead() {
  const actor = await requirePermission("notifications.read");
  await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
  await writeAudit(actor.id, "notifications.read", "Notification", null, "Marked every notification read.");
  redirect("/admin/notifications?notice=notifications-read");
}
