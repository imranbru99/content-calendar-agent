"use server";

import { redirect } from "next/navigation";
import { canEditTopic } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { templateHasRequiredTokens } from "@/lib/draft";
import { prisma } from "@/lib/db";
import { can, requirePermission, requireUser } from "@/server/session";
import {
  checkedYes,
  parseBounded,
  textValue,
  validateKind,
  validateSlug,
} from "@/lib/validators";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function saveChannel(formData: FormData) {
  const actor = await requirePermission("channels.manage");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/channels/${id}` : "/admin/channels/new";
  const name = textValue(formData.get("name"));
  const slug = textValue(formData.get("slug")).toLowerCase();
  const kind = textValue(formData.get("kind"));
  const template = textValue(formData.get("template"));
  const blurb = textValue(formData.get("blurb"));
  const active = formData.getAll("active").includes("yes");
  if (!parseBounded(name, 2, 80)) fail(base, "name");
  if (validateSlug(slug)) fail(base, "slug");
  if (!validateKind(kind)) fail(base, "kind");
  if (!parseBounded(template, 40, 4000)) fail(base, "template");
  if (!templateHasRequiredTokens(template)) fail(base, "template-tokens");
  if (blurb.length > 400) fail(base, "blurb");

  const clash = await prisma.channel.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) fail(base, "channel-taken");

  if (id) {
    const existing = await prisma.channel.findUnique({ where: { id } });
    if (!existing) fail("/admin/channels", "channel-missing");
    await prisma.channel.update({ where: { id }, data: { name, slug, kind, template, blurb, active } });
    await writeAudit(actor.id, "channels.update", "Channel", id, `Updated channel ${name}.`);
    redirect(`/admin/channels/${id}?notice=saved`);
  }
  const created = await prisma.channel.create({ data: { name, slug, kind, template, blurb, active } });
  await writeAudit(actor.id, "channels.create", "Channel", created.id, `Created channel ${name}.`);
  redirect(`/admin/channels/${created.id}?notice=created`);
}

export async function deleteChannel(formData: FormData) {
  const actor = await requirePermission("channels.manage");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/channels/${id}`, "confirm");
  const existing = await prisma.channel.findUnique({ where: { id }, include: { _count: { select: { posts: true } } } });
  if (!existing) fail("/admin/channels", "channel-missing");
  if (existing._count.posts > 0) fail(`/admin/channels/${id}`, "channel-in-use");
  await prisma.channel.delete({ where: { id } });
  await writeAudit(actor.id, "channels.delete", "Channel", id, `Deleted channel ${existing.name}.`);
  redirect("/admin/channels?notice=deleted");
}

export async function saveTopic(formData: FormData) {
  const actor = await requireUser();
  const desk = textValue(formData.get("desk")) === "1";
  const id = textValue(formData.get("id"));
  const base = desk ? (id ? `/admin/topics/${id}` : "/admin/topics/new") : id ? `/topics/${id}` : "/topics/new";
  const existing = id ? await prisma.topic.findUnique({ where: { id } }) : null;
  if (id && !existing) fail(desk ? "/admin/topics" : "/topics", "topic-missing");
  if (existing && !canEditTopic(actor, existing.ownerId)) redirect("/forbidden");
  if (!existing && !can(actor, "posts.write.own") && !can(actor, "topics.manage")) redirect("/forbidden");

  const name = textValue(formData.get("name"));
  const slug = textValue(formData.get("slug")).toLowerCase();
  const audience = textValue(formData.get("audience"));
  const angle = textValue(formData.get("angle"));
  const notes = textValue(formData.get("notes"));
  if (!parseBounded(name, 2, 120)) fail(base, "name");
  if (validateSlug(slug)) fail(base, "slug");
  if (!parseBounded(audience, 2, 180)) fail(base, "audience");
  if (!parseBounded(angle, 2, 240)) fail(base, "angle");
  if (notes.length > 2000) fail(base, "note");

  const shared = formData.getAll("shared").includes("yes");
  let ownerId: string | null = actor.id;
  if (can(actor, "topics.manage")) {
    ownerId = shared ? null : textValue(formData.get("ownerId")) || actor.id;
    if (ownerId) {
      const owner = await prisma.user.findFirst({ where: { id: ownerId, active: true } });
      if (!owner) fail(base, "owner");
    }
  }

  const clash = await prisma.topic.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) fail(base, "topic-taken");

  if (existing) {
    await prisma.topic.update({ where: { id: existing.id }, data: { name, slug, audience, angle, notes, ownerId } });
    await writeAudit(actor.id, "topics.update", "Topic", existing.id, `Updated topic ${name}.`);
    redirect(`${desk ? `/admin/topics/${existing.id}` : `/topics/${existing.id}`}?notice=saved`);
  }
  const created = await prisma.topic.create({ data: { name, slug, audience, angle, notes, ownerId } });
  await writeAudit(actor.id, "topics.create", "Topic", created.id, `Created topic ${name}.`);
  redirect(`${desk ? `/admin/topics/${created.id}` : `/topics/${created.id}`}?notice=created`);
}

export async function deleteTopic(formData: FormData) {
  const actor = await requireUser();
  const desk = textValue(formData.get("desk")) === "1";
  const id = textValue(formData.get("id"));
  const back = desk ? `/admin/topics/${id}` : `/topics/${id}`;
  if (!checkedYes(formData, "confirm")) fail(back, "confirm");
  const existing = await prisma.topic.findUnique({ where: { id }, include: { _count: { select: { posts: true } } } });
  if (!existing) fail(desk ? "/admin/topics" : "/topics", "topic-missing");
  if (!canEditTopic(actor, existing.ownerId)) redirect("/forbidden");
  if (existing._count.posts > 0) fail(back, "topic-in-use");
  await prisma.topic.delete({ where: { id } });
  await writeAudit(actor.id, "topics.delete", "Topic", id, `Deleted topic ${existing.name}.`);
  redirect(`${desk ? "/admin/topics" : "/topics"}?notice=deleted`);
}
