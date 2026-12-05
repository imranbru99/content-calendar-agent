import type { Metadata } from "next";
import Link from "next/link";
import { CalendarBoard } from "@/components/calendar-board";
import { PrintButton } from "@/components/print-button";
import { PageHeader } from "@/components/ui";
import { postWhere, seesAllPosts } from "@/lib/access";
import { prisma } from "@/lib/db";
import { weekdayLabel } from "@/lib/format";
import { addDays, atNoonUtc, dayKey, mondayOnOrBefore, twoWeekWeekdays } from "@/lib/planner";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const actor = await requireUser();
  const query = await searchParams;
  const requested = query.week && /^\d{4}-\d{2}-\d{2}$/.test(query.week) ? atNoonUtc(query.week) : new Date();
  const monday = mondayOnOrBefore(requested);
  const days = twoWeekWeekdays(monday);
  const start = atNoonUtc(days[0]);
  const end = atNoonUtc(days[days.length - 1]);
  const posts = await prisma.post.findMany({
    where: {
      ...postWhere(actor),
      scheduledFor: { gte: start, lte: end },
    },
    include: { channel: true, owner: true },
    orderBy: { scheduledFor: "asc" },
  });
  const prev = dayKey(addDays(monday, -7));
  const next = dayKey(addDays(monday, 7));
  return (
    <>
      <PageHeader
        eyebrow="Two weeks"
        title={weekdayLabel(start)}
        lede="Monday through Friday, two weeks at a time. An empty cell is a free slot for every channel that is not already listed that day."
        action={<PrintButton />}
      />
      <div className="no-print mb-4 flex gap-3 text-sm">
        <Link className="font-semibold text-brand" href={`/calendar?week=${prev}`}>Previous week</Link>
        <Link className="font-semibold text-brand" href={`/calendar?week=${next}`}>Next week</Link>
      </div>
      <CalendarBoard days={days} posts={posts} hrefBase="/posts" showOwner={seesAllPosts(actor)} />
    </>
  );
}
