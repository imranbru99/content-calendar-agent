"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { canEditPost, canWritePosts, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { createDraftPost, DraftError, enqueuePostDraft } from "@/lib/jobs";
import { drafterEnabled } from "@/lib/settings";
import { can, requireUser } from "@/server/session";
import {
  appPath,
  checkedYes,
  parseBounded,
  parseWeekday,
  textValue,
  validateStatus,
  weekdayError,
} from "@/lib/validators";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function savePost(formData: FormData) {
  const actor = await requireUser();
  if (!canWritePosts(actor)) redirect("/forbidden");
  const desk = textValue(formData.get("desk")) === "1";
  const id = textValue(formData.get("id"));
  const base = appPath(desk, id ? `/posts/${id}` : "/posts/new");
  const existing = id ? await prisma.post.findUnique({ where: { id } }) : null;
  if (id && !existing) fail(appPath(desk, "/posts"), "post-missing");
  if (existing && !canEditPost(actor, existing.ownerId)) redirect("/forbidden");

  const ownerId = await resolveOwnerId(actor, textValue(formData.get("ownerId")) || existing?.ownerId || "");
  if (!ownerId) fail(base, "owner");
  const channelId = textValue(formData.get("channelId"));
  const topicId = textValue(formData.get("topicId"));
  const channel = await prisma.channel.findUnique({ where: { id: channelId } });
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!channel) fail(base, "channel");
  if (!topic) fail(base, "topic");
  const when = parseWeekday(textValue(formData.get("scheduledFor")));
  const dateCode = weekdayError(when);
  if (dateCode || !(when instanceof Date)) fail(base, dateCode ?? "date");
  const status = textValue(formData.get("status"));
  if (!validateStatus(status)) fail(base, "status");
  const title = textValue(formData.get("title"));
  const body = textValue(formData.get("body"));
  const audience = textValue(formData.get("audience"));
  if (!parseBounded(title, 2, 140)) fail(base, "title");
  if (!parseBounded(audience, 2, 180)) fail(base, "audience");
  if (status !== "idea" && !parseBounded(body, 20, 8000)) fail(base, "body");
  if (body.length > 8000) fail(base, "body");

  try {
    if (existing) {
      await prisma.post.update({
        where: { id: existing.id },
        data: { ownerId, channelId, topicId, scheduledFor: when, status, title, body, audience },
      });
      await writeAudit(actor.id, "posts.update", "Post", existing.id, `Updated ${title} (${status}).`);
      redirect(`${appPath(desk, `/posts/${existing.id}`)}?notice=saved`);
    }
    const created = await prisma.post.create({
      data: { ownerId, channelId, topicId, scheduledFor: when, status, title, body, audience },
    });
    await writeAudit(actor.id, "posts.create", "Post", created.id, `Created ${title} (${status}).`);
    redirect(`${appPath(desk, `/posts/${created.id}`)}?notice=created`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      fail(base, "slot-taken");
    }
    throw error;
  }
}

export async function deletePost(formData: FormData) {
  const actor = await requireUser();
  const desk = textValue(formData.get("desk")) === "1";
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(appPath(desk, `/posts/${id}`), "confirm");
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) fail(appPath(desk, "/posts"), "post-missing");
  if (!canEditPost(actor, existing.ownerId)) redirect("/forbidden");
  await prisma.post.delete({ where: { id } });
  await writeAudit(actor.id, "posts.delete", "Post", id, `Deleted ${existing.title}.`);
  redirect(`${appPath(desk, "/posts")}?notice=deleted`);
}

export async function markPosted(formData: FormData) {
  const actor = await requireUser();
  const desk = textValue(formData.get("desk")) === "1";
  const id = textValue(formData.get("id"));
  const existing = await prisma.post.findUnique({ where: { id }, include: { channel: true, owner: true } });
  if (!existing) fail(appPath(desk, "/posts"), "post-missing");
  if (!canEditPost(actor, existing.ownerId)) redirect("/forbidden");
  await prisma.post.update({ where: { id }, data: { status: "posted" } });
  const detail = `Marked "${existing.title}" posted on ${existing.channel.name}. Status only. No channel API was called.`;
  await writeAudit(actor.id, "posts.posted", "Post", id, detail);
  if (existing.ownerId !== actor.id && existing.owner.notifyOnDraft) {
    await prisma.notification.create({
      data: {
        userId: existing.ownerId,
        postId: id,
        title: `${existing.channel.name} marked posted`,
        body: detail,
      },
    });
  }
  redirect(`${appPath(desk, `/posts/${id}`)}?notice=posted`);
}

export async function draftNow(formData: FormData) {
  const actor = await requireUser();
  if (!canWritePosts(actor)) redirect("/forbidden");
  const desk = textValue(formData.get("desk")) === "1";
  const back = appPath(desk, "/planner");
  if (!(await drafterEnabled())) fail(back, "drafter-off");
  const ownerId = await resolveOwnerId(actor, textValue(formData.get("ownerId")));
  if (!ownerId) fail(back, "owner");
  try {
    const { post } = await createDraftPost({
      ownerId,
      channelId: textValue(formData.get("channelId")),
      topicId: textValue(formData.get("topicId")),
      audience: textValue(formData.get("audience")),
      actorId: actor.id,
    });
    redirect(`${appPath(desk, `/posts/${post.id}`)}?notice=drafted`);
  } catch (error) {
    if (error instanceof DraftError) fail(back, error.code);
    throw error;
  }
}

export async function queueDraft(formData: FormData) {
  const actor = await requireUser();
  if (!canWritePosts(actor) && !can(actor, "jobs.process")) redirect("/forbidden");
  const desk = textValue(formData.get("desk")) === "1";
  const back = desk ? "/admin/jobs" : "/planner";
  if (!(await drafterEnabled())) fail(back, "drafter-off");
  const ownerId = await resolveOwnerId(actor, textValue(formData.get("ownerId")));
  const channelId = textValue(formData.get("channelId"));
  const topicId = textValue(formData.get("topicId"));
  const audience = textValue(formData.get("audience"));
  if (!ownerId) fail(back, "owner");
  const channel = await prisma.channel.findFirst({ where: { id: channelId, active: true } });
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!channel) fail(back, "channel");
  if (!topic) fail(back, "topic");
  const resolvedAudience = audience || topic.audience;
  if (!parseBounded(resolvedAudience, 2, 180)) fail(back, "audience");
  const job = await enqueuePostDraft({
    topicId,
    channelId,
    ownerId,
    audience: resolvedAudience,
    createdById: actor.id,
  });
  await writeAudit(actor.id, "jobs.enqueue", "Job", job.id, `Queued POST_DRAFT for ${topic.name} on ${channel.name}.`);
  redirect(`${back}?notice=queued`);
}
