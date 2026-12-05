import Link from "next/link";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass, tableClass, tableWrap } from "@/components/styles";
import { CheckField, ConfirmDelete, EmptyState, Field, PageHeader, StatusBadge } from "@/components/ui";
import { activeCreators, canEditTopic, topicWhere } from "@/lib/access";
import { CHANNEL_KINDS, labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deleteChannel, deleteTopic, saveChannel, saveTopic } from "@/server/catalog-actions";
import { can, requireUser } from "@/server/session";

export async function ChannelList({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requireUser();
  const channels = await prisma.channel.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Templates"
        title="Channels"
        lede="A channel template is the draft pattern. It must name {topic}, {audience}, and {channel}. Editors change templates on the desk."
      />
      <div className="grid gap-4">
        {channels.map((channel) => (
          <article key={channel.id} className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl">{channel.name}</h2>
              <StatusBadge value={channel.kind} />
            </div>
            <p className="mt-2 text-sm text-muted">{channel.blurb}</p>
            <p className="mt-3 text-sm">{channel._count.posts} posts · {channel.active ? "Active" : "Paused"}</p>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl bg-bg p-3 text-sm">{channel.template}</pre>
          </article>
        ))}
      </div>
    </>
  );
}

export async function AdminChannelList({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireUser();
  const channels = await prisma.channel.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Templates"
        title="Channels"
        lede="The drafter fills these templates. Tokens stay literal until a POST_DRAFT job or the planner runs."
        action={can(actor, "channels.manage") ? <Link className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" href="/admin/channels/new">New channel</Link> : null}
      />
      <div className={`${panelClass} ${tableWrap}`}>
        <table className={tableClass}>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-2 py-2 font-semibold">Channel</th>
              <th className="px-2 py-2 font-semibold">Kind</th>
              <th className="px-2 py-2 font-semibold">Posts</th>
              <th className="px-2 py-2 font-semibold">State</th>
            </tr>
          </thead>
          <tbody>
            {channels.map((channel) => (
              <tr key={channel.id} className="border-b border-line last:border-0">
                <td className="px-2 py-3">
                  <Link className="font-semibold text-brand" href={`/admin/channels/${channel.id}`}>{channel.name}</Link>
                  <p className="text-muted">{channel.slug}</p>
                </td>
                <td className="px-2 py-3">{labelOf(channel.kind)}</td>
                <td className="px-2 py-3">{channel._count.posts}</td>
                <td className="px-2 py-3">{channel.active ? "Active" : "Paused"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export async function ChannelEditor({ searchParams, id }: { searchParams: Promise<PageQuery>; id?: string }) {
  const actor = await requireUser();
  if (!can(actor, "channels.manage")) notFound();
  const existing = id ? await prisma.channel.findUnique({ where: { id } }) : null;
  if (id && !existing) notFound();
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Channel" title={existing ? existing.name : "New channel"} lede="Keep {topic}, {audience}, and {channel} in the template. {angle}, {kind}, and {date} are optional." />
      <form action={saveChannel} className={`${panelClass} grid gap-4`}>
        {existing ? <input type="hidden" name="id" value={existing.id} /> : null}
        <Field label="Name"><input className={inputClass} name="name" required defaultValue={existing?.name ?? ""} /></Field>
        <Field label="Slug"><input className={inputClass} name="slug" required defaultValue={existing?.slug ?? ""} /></Field>
        <Field label="Kind">
          <select className={inputClass} name="kind" defaultValue={existing?.kind ?? "blog"}>
            {CHANNEL_KINDS.map((kind) => (
              <option key={kind} value={kind}>{labelOf(kind)}</option>
            ))}
          </select>
        </Field>
        <Field label="Blurb"><input className={inputClass} name="blurb" defaultValue={existing?.blurb ?? ""} /></Field>
        <Field label="Template" hint="Required tokens: {topic} {audience} {channel}">
          <textarea className={`${inputClass} min-h-56 font-mono text-sm`} name="template" required defaultValue={existing?.template ?? "Write a {channel} piece for {audience} about {topic}. Angle: {angle}."} />
        </Field>
        <CheckField name="active" label="Active for new drafts" defaultChecked={existing?.active ?? true} />
        <SubmitButton label={existing ? "Save channel" : "Create channel"} />
      </form>
      {existing ? (
        <div className={`${panelClass} mt-4`}>
          <ConfirmDelete action={deleteChannel} id={existing.id} label="Delete channel" hint="Delete this channel only if no posts use it." />
        </div>
      ) : null}
    </>
  );
}

export async function TopicList({ searchParams, desk }: { searchParams: Promise<PageQuery>; desk: boolean }) {
  const actor = await requireUser();
  const topics = await prisma.topic.findMany({
    where: topicWhere(actor),
    include: { owner: true, _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });
  const base = desk ? "/admin/topics" : "/topics";
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Subjects"
        title="Topics"
        lede="A topic carries the audience and the angle. Shared topics are available to every creator. Personal topics stay with their owner."
        action={
          can(actor, "posts.write.own") || can(actor, "topics.manage") ? (
            <Link className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" href={`${base}/new`}>
              New topic
            </Link>
          ) : null
        }
      />
      {topics.length === 0 ? (
        <EmptyState title="No topics yet" body="Add a topic before the planner can draft a weekday." href={`${base}/new`} action="Add a topic" />
      ) : (
        <div className={`${panelClass} ${tableWrap}`}>
          <table className={tableClass}>
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-2 py-2 font-semibold">Topic</th>
                <th className="px-2 py-2 font-semibold">Audience</th>
                <th className="px-2 py-2 font-semibold">Posts</th>
                <th className="px-2 py-2 font-semibold">Owner</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((topic) => (
                <tr key={topic.id} className="border-b border-line last:border-0">
                  <td className="px-2 py-3">
                    <Link className="font-semibold text-brand" href={`${base}/${topic.id}`}>{topic.name}</Link>
                    <p className="text-muted">{topic.angle}</p>
                  </td>
                  <td className="px-2 py-3">{topic.audience}</td>
                  <td className="px-2 py-3">{topic._count.posts}</td>
                  <td className="px-2 py-3">{topic.owner?.name ?? "Shared"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export async function TopicEditor({ searchParams, desk, id }: { searchParams: Promise<PageQuery>; desk: boolean; id?: string }) {
  const actor = await requireUser();
  const existing = id ? await prisma.topic.findUnique({ where: { id } }) : null;
  if (id && !existing) notFound();
  if (existing) {
    const visible = await prisma.topic.findFirst({ where: { id, ...topicWhere(actor) } });
    if (!visible) notFound();
  } else if (!can(actor, "posts.write.own") && !can(actor, "topics.manage")) {
    notFound();
  }
  const editable = existing ? canEditTopic(actor, existing.ownerId) : true;
  const owners = can(actor, "topics.manage") ? await activeCreators() : [];
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Topic"
        title={existing ? existing.name : "New topic"}
        lede={editable ? "The audience and angle are copied into the draft when the planner runs." : "You can read this topic. Editors change shared topics."}
      />
      {editable ? (
        <form action={saveTopic} className={`${panelClass} grid gap-4`}>
          {desk ? <input type="hidden" name="desk" value="1" /> : null}
          {existing ? <input type="hidden" name="id" value={existing.id} /> : null}
          <Field label="Name"><input className={inputClass} name="name" required defaultValue={existing?.name ?? ""} /></Field>
          <Field label="Slug"><input className={inputClass} name="slug" required defaultValue={existing?.slug ?? ""} /></Field>
          <Field label="Audience"><input className={inputClass} name="audience" required defaultValue={existing?.audience ?? actor.audienceDefault} /></Field>
          <Field label="Angle"><input className={inputClass} name="angle" required defaultValue={existing?.angle ?? ""} /></Field>
          <Field label="Notes"><textarea className={`${inputClass} min-h-28`} name="notes" defaultValue={existing?.notes ?? ""} /></Field>
          {can(actor, "topics.manage") ? (
            <>
              <Field label="Owner" hint="Used when the topic is not shared.">
                <select className={inputClass} name="ownerId" defaultValue={existing?.ownerId ?? actor.id}>
                  {owners.map((owner) => (
                    <option key={owner.id} value={owner.id}>{owner.name}</option>
                  ))}
                </select>
              </Field>
              <CheckField name="shared" label="Shared with every creator" defaultChecked={existing ? existing.ownerId === null : false} />
            </>
          ) : null}
          <SubmitButton label={existing ? "Save topic" : "Create topic"} />
        </form>
      ) : existing ? (
        <article className={panelClass}>
          <p><span className="font-semibold">Audience.</span> {existing.audience}</p>
          <p className="mt-2"><span className="font-semibold">Angle.</span> {existing.angle}</p>
          {existing.notes ? <p className="mt-2 whitespace-pre-wrap">{existing.notes}</p> : null}
        </article>
      ) : null}
      {existing && editable ? (
        <div className={`${panelClass} mt-4`}>
          <ConfirmDelete
            action={deleteTopic}
            id={existing.id}
            label="Delete topic"
            hint="Delete this topic only if no posts use it."
            extra={desk ? <input type="hidden" name="desk" value="1" /> : null}
          />
        </div>
      ) : null}
    </>
  );
}
