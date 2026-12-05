import type { Metadata } from "next";
import { panelClass } from "@/components/styles";

export const metadata: Metadata = { title: "Features" };

const blocks = [
  {
    title: "One slot is a weekday, a channel, and a creator",
    body: "Saturday and Sunday are not slots. A creator can publish a blog post and a short social note on the same Monday because those are different channels. The same channel cannot take that Monday twice.",
  },
  {
    title: "The drafter is a template, not a remote model",
    body: "Each channel stores a template with {topic}, {audience}, and {channel}. When drafterEnabled is on, the planner and the POST_DRAFT job replace those tokens with the topic name, the audience line, and the channel name, then save a post with status drafted.",
  },
  {
    title: "Posted means posted in Cadence",
    body: "The status list is idea, drafted, approved, and posted. Marking posted writes an audit line and changes the badge. There is no social API, no email send, and no auto-post.",
  },
  {
    title: "The queue is visible",
    body: "Editors enqueue POST_DRAFT from the desk or leave a job for npm run jobs. The job record stores the payload, the result, and any error, including the message when the drafter flag is off.",
  },
  {
    title: "Permissions live in the database",
    body: "Creators read and write their own posts. Editors hold the rest of the desk except users.delete and roles.write. Admins keep those two. A creator who guesses an admin URL is turned away.",
  },
  {
    title: "The public journal is a different table",
    body: "Marketing articles, pricing, and testimonials are site content. They are not the posts on a creator's calendar, and exporting CSV does not mix the two.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Product</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">What the calendar actually does</h1>
      <p className="mt-4 text-lg text-muted">
        Cadence is a planning desk. It suggests the next open weekday and writes a draft you can edit. You still publish the work wherever it belongs.
      </p>
      <div className="mt-8 grid gap-4">
        {blocks.map((block) => (
          <article key={block.title} className={panelClass}>
            <h2 className="font-display text-2xl">{block.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{block.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
