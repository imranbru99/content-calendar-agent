import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass, tableClass, tableWrap } from "@/components/styles";
import { Field, PageHeader, StatusBadge } from "@/components/ui";
import { labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { queueDraft } from "@/server/post-actions";
import { runDueJobs } from "@/server/admin-actions";
import { can, requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("jobs.read");
  const [jobs, channels, topics, owners] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.channel.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.topic.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Queue"
        title="POST_DRAFT"
        lede="The same handler runs here and from npm run jobs. It writes a drafted post on the next empty weekday for that creator and channel. It does not publish anywhere."
      />
      {can(actor, "jobs.process") ? (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <form action={runDueJobs} className={panelClass}>
            <h2 className="font-display text-2xl">Run due jobs</h2>
            <p className="mt-2 text-sm text-muted">Pending jobs whose run time has passed are locked, filled from the channel template, and marked completed or failed.</p>
            <div className="mt-4">
              <SubmitButton label="Run due jobs" pendingLabel="Running…" />
            </div>
          </form>
          <form action={queueDraft} className={`${panelClass} grid gap-4`}>
            <input type="hidden" name="desk" value="1" />
            <h2 className="font-display text-2xl">Queue a draft</h2>
            <Field label="Creator">
              <select className={inputClass} name="ownerId" defaultValue={owners[0]?.id}>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>{owner.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Channel">
              <select className={inputClass} name="channelId" defaultValue={channels[0]?.id}>
                {channels.map((channel) => (
                  <option key={channel.id} value={channel.id}>{channel.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Topic">
              <select className={inputClass} name="topicId" defaultValue={topics[0]?.id}>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>{topic.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Audience override" hint="Optional. The topic audience is used when this is blank.">
              <input className={inputClass} name="audience" />
            </Field>
            <SubmitButton label="Enqueue POST_DRAFT" pendingLabel="Queuing…" variant="ghost" />
          </form>
        </div>
      ) : null}
      <div className={`${panelClass} ${tableWrap}`}>
        <table className={tableClass}>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-2 py-2 font-semibold">When</th>
              <th className="px-2 py-2 font-semibold">Type</th>
              <th className="px-2 py-2 font-semibold">Status</th>
              <th className="px-2 py-2 font-semibold">By</th>
              <th className="px-2 py-2 font-semibold">Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-b border-line align-top last:border-0">
                <td className="px-2 py-3">{formatWhen(job.createdAt)}</td>
                <td className="px-2 py-3">{labelOf(job.type)}</td>
                <td className="px-2 py-3"><StatusBadge value={job.status} /></td>
                <td className="px-2 py-3">{job.createdBy?.name ?? "System"}</td>
                <td className="px-2 py-3 text-muted">{job.result || job.lastError || "Waiting"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
