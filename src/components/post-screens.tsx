import Link from "next/link";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass, tableClass, tableWrap } from "@/components/styles";
import { CheckField, ConfirmDelete, EmptyState, Field, PageHeader, StatusBadge } from "@/components/ui";
import { activeCreators, canEditPost, canWriteAllPosts, canWritePosts, postWhere, seesAllPosts } from "@/lib/access";
import { POST_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dateInputValue, weekdayLabel } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { deletePost, markPosted, savePost } from "@/server/post-actions";
import { requireUser } from "@/server/session";
import { appPath, firstQuery } from "@/lib/validators";

const postInclude = { channel: true, topic: true, owner: true } as const;

export async function PostList({ searchParams, desk }: { searchParams: Promise<PageQuery>; desk: boolean }) {
  const actor = await requireUser();
  const query = await searchParams;
  const status = firstQuery(query.status) || "";
  const channelId = firstQuery(query.channel) || "";
  const where = {
    ...postWhere(actor),
    ...(status && POST_STATUSES.includes(status as (typeof POST_STATUSES)[number]) ? { status } : {}),
    ...(channelId ? { channelId } : {}),
  };
  const [posts, channels] = await Promise.all([
    prisma.post.findMany({ where, include: postInclude, orderBy: { scheduledFor: "asc" } }),
    prisma.channel.findMany({ orderBy: { name: "asc" } }),
  ]);
  const base = appPath(desk, "/posts");
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Calendar"
        title="Posts"
        lede="Each row is one creator, one channel, and one weekday. Marking posted changes the status in Cadence and does not call a network."
        action={
          canWritePosts(actor) ? (
            <Link className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" href={`${base}/new`}>
              New post
            </Link>
          ) : null
        }
      />
      <form className="mb-4 flex flex-wrap gap-3" method="get">
        <select className={inputClass} name="status" defaultValue={status} aria-label="Status">
          <option value="">All statuses</option>
          {POST_STATUSES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <select className={inputClass} name="channel" defaultValue={channelId} aria-label="Channel">
          <option value="">All channels</option>
          {channels.map((channel) => (
            <option key={channel.id} value={channel.id}>{channel.name}</option>
          ))}
        </select>
        <button className="inline-flex min-h-11 items-center rounded-full border border-line bg-elev px-4 text-sm font-semibold" type="submit">
          Filter
        </button>
      </form>
      {posts.length === 0 ? (
        <EmptyState title="No posts in this filter" body="The next empty weekday is still open. Use the planner or add a post by hand." href={canWritePosts(actor) ? `${base}/new` : undefined} action="Add a post" />
      ) : (
        <div className={`${panelClass} ${tableWrap}`}>
          <table className={tableClass}>
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-2 py-2 font-semibold">Weekday</th>
                <th className="px-2 py-2 font-semibold">Title</th>
                <th className="px-2 py-2 font-semibold">Channel</th>
                <th className="px-2 py-2 font-semibold">Status</th>
                {seesAllPosts(actor) ? <th className="px-2 py-2 font-semibold">Creator</th> : null}
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-b border-line last:border-0">
                  <td className="px-2 py-3">{weekdayLabel(post.scheduledFor)}</td>
                  <td className="px-2 py-3">
                    <Link className="font-semibold text-brand" href={`${base}/${post.id}`}>{post.title}</Link>
                    <p className="text-muted">{post.topic.name}</p>
                  </td>
                  <td className="px-2 py-3">{post.channel.name}</td>
                  <td className="px-2 py-3"><StatusBadge value={post.status} /></td>
                  {seesAllPosts(actor) ? <td className="px-2 py-3">{post.owner.name}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export async function PostEditor({ searchParams, desk, id }: { searchParams: Promise<PageQuery>; desk: boolean; id?: string }) {
  const actor = await requireUser();
  if (!canWritePosts(actor)) notFound();
  const existing = id
    ? await prisma.post.findUnique({ where: { id } })
    : null;
  if (id && !existing) notFound();
  if (existing && !canEditPost(actor, existing.ownerId)) notFound();
  const [channels, topics, owners] = await Promise.all([
    prisma.channel.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.topic.findMany({
      where: canWriteAllPosts(actor) ? {} : { OR: [{ ownerId: null }, { ownerId: actor.id }] },
      orderBy: { name: "asc" },
    }),
    canWriteAllPosts(actor) ? activeCreators() : Promise.resolve([]),
  ]);
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow={existing ? "Edit" : "New"}
        title={existing ? existing.title : "New post"}
        lede="Ideas can have a short body. Drafted, approved, and posted items need the full text. One post occupies a channel on a weekday."
      />
      <form action={savePost} className={`${panelClass} grid gap-4`}>
        {desk ? <input type="hidden" name="desk" value="1" /> : null}
        {existing ? <input type="hidden" name="id" value={existing.id} /> : null}
        {canWriteAllPosts(actor) ? (
          <Field label="Creator">
            <select className={inputClass} name="ownerId" defaultValue={existing?.ownerId ?? actor.id}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>{owner.name}</option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field label="Channel">
          <select className={inputClass} name="channelId" required defaultValue={existing?.channelId ?? channels[0]?.id}>
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id}>{channel.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Topic">
          <select className={inputClass} name="topicId" required defaultValue={existing?.topicId ?? topics[0]?.id}>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>{topic.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Weekday" hint="Monday to Friday, stored at 12:00 UTC.">
          <input className={inputClass} type="date" name="scheduledFor" required defaultValue={dateInputValue(existing?.scheduledFor)} />
        </Field>
        <Field label="Status">
          <select className={inputClass} name="status" defaultValue={existing?.status ?? "idea"}>
            {POST_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </Field>
        <Field label="Audience">
          <input className={inputClass} name="audience" required defaultValue={existing?.audience ?? actor.audienceDefault} />
        </Field>
        <Field label="Title">
          <input className={inputClass} name="title" required defaultValue={existing?.title ?? ""} />
        </Field>
        <Field label="Body">
          <textarea className={`${inputClass} min-h-48`} name="body" defaultValue={existing?.body ?? ""} />
        </Field>
        <SubmitButton label={existing ? "Save post" : "Create post"} />
      </form>
    </>
  );
}

export async function PostDetail({ searchParams, desk, id }: { searchParams: Promise<PageQuery>; desk: boolean; id: string }) {
  const actor = await requireUser();
  const post = await prisma.post.findFirst({ where: { id, ...postWhere(actor) }, include: postInclude });
  if (!post) notFound();
  const editable = canEditPost(actor, post.ownerId);
  const base = appPath(desk, "/posts");
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow={weekdayLabel(post.scheduledFor)}
        title={post.title}
        lede={`${post.channel.name} · ${post.topic.name} · ${post.audience}`}
        action={editable ? <Link className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm font-semibold" href={`${base}/${post.id}/edit`}>Edit</Link> : null}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusBadge value={post.status} />
        {seesAllPosts(actor) ? <span className="text-sm text-muted">{post.owner.name}</span> : null}
      </div>
      <article className={`${panelClass} whitespace-pre-wrap text-sm leading-relaxed`}>{post.body || "No body yet. This slot is still an idea."}</article>
      {editable ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <form action={markPosted} className={panelClass}>
            {desk ? <input type="hidden" name="desk" value="1" /> : null}
            <input type="hidden" name="id" value={post.id} />
            <h2 className="font-display text-2xl">Mark posted</h2>
            <p className="mt-2 text-sm text-muted">
              This sets the status to posted. Cadence does not call {post.channel.name}, email, or any other network.
            </p>
            <div className="mt-4">
              <SubmitButton label="Mark posted" pendingLabel="Updating…" />
            </div>
          </form>
          <div className={panelClass}>
            <h2 className="font-display text-2xl">Remove</h2>
            <div className="mt-3">
              <ConfirmDelete
                action={deletePost}
                id={post.id}
                label="Delete post"
                hint="Delete this post and free the weekday slot."
                extra={desk ? <input type="hidden" name="desk" value="1" /> : null}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function DeskFlag({ desk }: { desk: boolean }) {
  return desk ? <CheckField name="desk" label="Desk" defaultChecked /> : null;
}
