import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function seesAllPosts(user: SessionUser) {
  return can(user, "posts.read.all");
}

export function canWriteAllPosts(user: SessionUser) {
  return can(user, "posts.write.all");
}

export function canWritePosts(user: SessionUser) {
  return can(user, "posts.write.own") || can(user, "posts.write.all");
}

export function postWhere(user: SessionUser): Prisma.PostWhereInput {
  return seesAllPosts(user) ? {} : { ownerId: user.id };
}

export function canEditPost(user: SessionUser, ownerId: string) {
  if (canWriteAllPosts(user)) return true;
  return can(user, "posts.write.own") && user.id === ownerId;
}

export function topicWhere(user: SessionUser): Prisma.TopicWhereInput {
  if (can(user, "topics.manage") || can(user, "posts.read.all")) return {};
  return { OR: [{ ownerId: null }, { ownerId: user.id }] };
}

export function canEditTopic(user: SessionUser, ownerId: string | null) {
  if (can(user, "topics.manage")) return true;
  return can(user, "posts.write.own") && ownerId !== null && ownerId === user.id;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAllPosts(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activeCreators() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, role: { select: { name: true } } },
  });
}
