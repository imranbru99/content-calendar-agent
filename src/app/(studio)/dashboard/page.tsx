import Link from "next/link";
import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { panelClass } from "@/components/styles";
import { PageHeader, StatusBadge } from "@/components/ui";
import { postWhere } from "@/lib/access";
import { POST_STATUSES, labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { weekdayLabel } from "@/lib/format";
import { dayKey, nextEmptyWeekday } from "@/lib/planner";
import { drafterEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireUser();
  const where = postWhere(actor);
  const [posts, channels, flag] = await Promise.all([
    prisma.post.findMany({ where, include: { channel: true }, orderBy: { scheduledFor: "asc" } }),
    prisma.channel.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    drafterEnabled(),
  ]);
  const ownPosts = posts.filter((post) => post.ownerId === actor.id);
  const counts = POST_STATUSES.map((status) => ({
    status,
    count: posts.filter((post) => post.status === status).length,
  }));
  const upcoming = posts.filter((post) => post.scheduledFor >= new Date(Date.now() - 24 * 60 * 60 * 1000)).slice(0, 6);
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow={actor.name}
        title="This week"
        lede={`The drafter is ${flag ? "on" : "off"}. A slot is the next weekday with no post on that channel. Dates are UTC.`}
        action={<Link className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" href="/planner">Open planner</Link>}
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        {counts.map((row) => (
          <div key={row.status} className={panelClass}>
            <p className="text-sm text-muted">{labelOf(row.status)}</p>
            <p className="font-display text-4xl">{row.count}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panelClass}>
          <h2 className="font-display text-2xl">Next empty slot by channel</h2>
          <ul className="mt-4 grid gap-3">
            {channels.map((channel) => {
              const occupied = ownPosts.filter((post) => post.channelId === channel.id).map((post) => dayKey(post.scheduledFor));
              const slot = nextEmptyWeekday(occupied);
              return (
                <li key={channel.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold">{channel.name}</span>
                  <span className="text-muted">{weekdayLabel(slot)}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <section className={panelClass}>
          <h2 className="font-display text-2xl">Coming up</h2>
          {upcoming.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No upcoming posts. The planner can fill the next weekday.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {upcoming.map((post) => (
                <li key={post.id}>
                  <Link href={`/posts/${post.id}`} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="block font-semibold">{post.title}</span>
                      <span className="text-sm text-muted">{weekdayLabel(post.scheduledFor)} · {post.channel.name}</span>
                    </span>
                    <StatusBadge value={post.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
