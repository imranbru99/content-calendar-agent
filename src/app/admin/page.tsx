import type { Metadata } from "next";
import Link from "next/link";
import { BarList } from "@/components/charts";
import { panelClass } from "@/components/styles";
import { PageHeader, StatusBadge } from "@/components/ui";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { weekdayLabel } from "@/lib/format";
import { drafterEnabled, publicBrand } from "@/lib/settings";
import { can, requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Desk" };

export default async function AdminHomePage() {
  const actor = await requireDesk();
  const [statusGroups, channelGroups, channels, upcoming, flag, brand, users, jobs] = await Promise.all([
    prisma.post.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.post.groupBy({ by: ["channelId"], _count: { _all: true } }),
    prisma.channel.findMany(),
    prisma.post.findMany({
      where: { scheduledFor: { gte: new Date("2026-11-30T00:00:00.000Z") } },
      include: { channel: true, owner: true },
      orderBy: { scheduledFor: "asc" },
      take: 8,
    }),
    drafterEnabled(),
    publicBrand(),
    prisma.user.count({ where: { active: true } }),
    prisma.job.count({ where: { status: "pending" } }),
  ]);
  const channelName = new Map(channels.map((channel) => [channel.id, channel.name]));
  return (
    <>
      <PageHeader
        eyebrow={brand.studioName}
        title="Studio desk"
        lede={`${brand.companyName} has ${users} active accounts and ${jobs} pending job${jobs === 1 ? "" : "s"}. The drafter is ${flag ? "on" : "off"}.`}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panelClass}>
          <h2 className="mb-4 font-display text-2xl">Posts by status</h2>
          <BarList
            label="Posts by status"
            rows={statusGroups.map((row) => ({
              label: labelOf(row.status),
              value: row._count._all,
              display: String(row._count._all),
            }))}
          />
        </section>
        <section className={panelClass}>
          <h2 className="mb-4 font-display text-2xl">Posts by channel</h2>
          <BarList
            label="Posts by channel"
            rows={channelGroups.map((row) => ({
              label: channelName.get(row.channelId) ?? "Channel",
              value: row._count._all,
              display: String(row._count._all),
            }))}
          />
        </section>
      </div>
      <section className={`${panelClass} mt-4`}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Fortnight and after</h2>
          {can(actor, "export.posts") ? <Link className="text-sm font-semibold text-brand" href="/api/posts/export">Download CSV</Link> : null}
        </div>
        <ul className="grid gap-3">
          {upcoming.map((post) => (
            <li key={post.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <Link href={`/admin/posts/${post.id}`} className="font-semibold text-brand">{post.title}</Link>
              <span className="text-muted">{weekdayLabel(post.scheduledFor)} · {post.channel.name} · {post.owner.name}</span>
              <StatusBadge value={post.status} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
