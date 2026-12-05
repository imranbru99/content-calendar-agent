import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { shortWeekday } from "@/lib/format";
import { atNoonUtc } from "@/lib/planner";

export type CalendarPost = {
  id: string;
  title: string;
  status: string;
  scheduledFor: Date;
  channel: { name: string };
  owner?: { name: string };
};

export function CalendarBoard({
  days,
  posts,
  hrefBase,
  showOwner = false,
}: {
  days: string[];
  posts: CalendarPost[];
  hrefBase: string;
  showOwner?: boolean;
}) {
  return (
    <div className="print-sheet grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {days.map((day) => {
        const items = posts.filter((post) => post.scheduledFor.toISOString().slice(0, 10) === day);
        return (
          <section key={day} className="rounded-2xl border border-line bg-elev p-3 shadow-[var(--shadow)]" aria-label={shortWeekday(atNoonUtc(day))}>
            <h2 className="font-display text-lg">{shortWeekday(atNoonUtc(day))}</h2>
            {items.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Empty weekday</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {items.map((post) => (
                  <li key={post.id}>
                    <Link href={`${hrefBase}/${post.id}`} className="block rounded-xl border border-line bg-bg px-3 py-2 hover:bg-soft">
                      <span className="block text-sm font-semibold">{post.title}</span>
                      <span className="mt-1 block text-xs text-muted">{post.channel.name}</span>
                      {showOwner && post.owner ? <span className="block text-xs text-muted">{post.owner.name}</span> : null}
                      <span className="mt-2 block">
                        <StatusBadge value={post.status} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
