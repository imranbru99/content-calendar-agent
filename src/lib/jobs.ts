import { Prisma } from "@prisma/client";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { composeDraft } from "@/lib/draft";
import { weekdayLabel } from "@/lib/format";
import { dayKey, nextEmptyWeekday } from "@/lib/planner";
import { drafterEnabled } from "@/lib/settings";

export class DraftError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function createDraftPost(input: {
  ownerId: string;
  channelId: string;
  topicId: string;
  audience?: string;
  actorId: string | null;
}) {
  if (!(await drafterEnabled())) {
    throw new DraftError("drafter-off", "Drafter is turned off in settings.");
  }

  const [channel, topic, owner] = await Promise.all([
    prisma.channel.findUnique({ where: { id: input.channelId } }),
    prisma.topic.findUnique({ where: { id: input.topicId } }),
    prisma.user.findUnique({ where: { id: input.ownerId } }),
  ]);

  if (!channel || !channel.active) throw new DraftError("channel", "Channel is not available.");
  if (!topic) throw new DraftError("topic", "Topic was not found.");
  if (!owner || !owner.active) throw new DraftError("owner", "Creator is not available.");

  const audience = (input.audience?.trim() || topic.audience).trim();
  if (audience.length < 2 || audience.length > 180) {
    throw new DraftError("audience", "Audience is missing.");
  }

  const existing = await prisma.post.findMany({
    where: { ownerId: owner.id, channelId: channel.id },
    select: { scheduledFor: true },
  });
  const slot = nextEmptyWeekday(existing.map((row) => dayKey(row.scheduledFor)));
  const draft = composeDraft({
    topicName: topic.name,
    audience,
    angle: topic.angle,
    notes: topic.notes,
    channelName: channel.name,
    channelKind: channel.kind,
    template: channel.template,
    scheduledFor: slot,
  });

  try {
    const post = await prisma.post.create({
      data: {
        channelId: channel.id,
        topicId: topic.id,
        ownerId: owner.id,
        scheduledFor: slot,
        status: "drafted",
        title: draft.title,
        body: draft.body,
        audience,
      },
    });
    if (owner.notifyOnDraft) {
      await prisma.notification.create({
        data: {
          userId: owner.id,
          postId: post.id,
          title: `Draft ready for ${channel.name}`,
          body: `${draft.title} is on ${draft.dateLabel}. It stays in Cadence until you publish it yourself.`,
        },
      });
    }
    const summary = `Drafted "${draft.title}" on ${channel.name} for ${weekdayLabel(slot)}. Status is drafted. No network was called.`;
    await writeAudit(input.actorId, "posts.draft", "Post", post.id, summary);
    return { post, summary };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new DraftError("slot-taken", "That weekday slot was just filled.");
    }
    throw error;
  }
}

export async function enqueuePostDraft(input: {
  topicId: string;
  channelId: string;
  ownerId: string;
  audience: string;
  createdById: string;
}) {
  return prisma.job.create({
    data: {
      type: "POST_DRAFT",
      payload: JSON.stringify({
        topicId: input.topicId,
        channelId: input.channelId,
        ownerId: input.ownerId,
        audience: input.audience,
      }),
      status: "pending",
      runAt: new Date(),
      createdById: input.createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "POST_DRAFT") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let parsed: { topicId?: string; channelId?: string; ownerId?: string; audience?: string };
  try {
    parsed = JSON.parse(payload) as typeof parsed;
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.topicId || !parsed.channelId || !parsed.ownerId) {
    throw new Error("POST_DRAFT payload needs topicId, channelId, and ownerId.");
  }
  const { post, summary } = await createDraftPost({
    topicId: parsed.topicId,
    channelId: parsed.channelId,
    ownerId: parsed.ownerId,
    audience: parsed.audience,
    actorId,
  });
  return { postId: post.id, summary };
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: "completed",
          result: result.summary.slice(0, 4000),
          lastError: "",
          postId: result.postId,
        },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
