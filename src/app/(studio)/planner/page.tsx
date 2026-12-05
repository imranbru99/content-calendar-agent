import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { Field, PageHeader } from "@/components/ui";
import { canWriteAllPosts, postWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { composeDraft } from "@/lib/draft";
import { weekdayLabel } from "@/lib/format";
import { dayKey, nextEmptyWeekday } from "@/lib/planner";
import { drafterEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { draftNow, queueDraft } from "@/server/post-actions";
import { requireUser } from "@/server/session";
import { firstQuery } from "@/lib/validators";

export const metadata: Metadata = { title: "Planner" };

export default async function PlannerPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireUser();
  const query = await searchParams;
  const [channels, topics, flag] = await Promise.all([
    prisma.channel.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.topic.findMany({
      where: canWriteAllPosts(actor) ? {} : { OR: [{ ownerId: null }, { ownerId: actor.id }] },
      orderBy: { name: "asc" },
    }),
    drafterEnabled(),
  ]);
  const channel = channels.find((item) => item.id === firstQuery(query.channelId)) ?? channels[0];
  const topic = topics.find((item) => item.id === firstQuery(query.topicId)) ?? topics[0];
  const audience = firstQuery(query.audience) || topic?.audience || actor.audienceDefault;
  let preview: { title: string; body: string; when: string } | null = null;
  if (channel && topic && audience.length >= 2) {
    const occupied = await prisma.post.findMany({
      where: { ...postWhere(actor), channelId: channel.id, ...(canWriteAllPosts(actor) ? { ownerId: actor.id } : {}) },
      select: { scheduledFor: true },
    });
    const slot = nextEmptyWeekday(occupied.map((row) => dayKey(row.scheduledFor)));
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
    preview = { title: draft.title, body: draft.body, when: weekdayLabel(slot) };
  }

  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Planner"
        title="Next empty weekday"
        lede={flag
          ? "Choose a topic and a channel. The suggestion is the next weekday that channel is free, plus a draft filled from its template."
          : "The drafter flag is off. You can still see the next empty weekday. Draft text will not be saved until an admin turns drafterEnabled on."}
      />
      <form className={`${panelClass} grid gap-4 md:grid-cols-2`} method="get">
        <Field label="Channel">
          <select className={inputClass} name="channelId" defaultValue={channel?.id}>
            {channels.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Topic">
          <select className={inputClass} name="topicId" defaultValue={topic?.id}>
            {topics.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Audience" hint="Leave the topic audience, or override it for this draft.">
          <input className={inputClass} name="audience" defaultValue={audience} />
        </Field>
        <div className="flex items-end">
          <button className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold" type="submit">
            Update suggestion
          </button>
        </div>
      </form>
      {preview && channel && topic ? (
        <section className={`${panelClass} mt-4`}>
          <p className="text-sm font-semibold text-accent">{preview.when}</p>
          <h2 className="mt-1 font-display text-3xl">{preview.title}</h2>
          <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed">{preview.body}</pre>
          <div className="mt-6 flex flex-wrap gap-3">
            <form action={draftNow}>
              <input type="hidden" name="channelId" value={channel.id} />
              <input type="hidden" name="topicId" value={topic.id} />
              <input type="hidden" name="audience" value={audience} />
              <input type="hidden" name="ownerId" value={actor.id} />
              <SubmitButton label="Draft this slot" pendingLabel="Drafting…" />
            </form>
            <form action={queueDraft}>
              <input type="hidden" name="channelId" value={channel.id} />
              <input type="hidden" name="topicId" value={topic.id} />
              <input type="hidden" name="audience" value={audience} />
              <input type="hidden" name="ownerId" value={actor.id} />
              <SubmitButton label="Queue POST_DRAFT" pendingLabel="Queuing…" variant="ghost" />
            </form>
          </div>
        </section>
      ) : (
        <p className="mt-4 text-sm text-muted">Add a channel and a topic before the planner can suggest a slot.</p>
      )}
    </>
  );
}
