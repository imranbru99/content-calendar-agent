import type { Metadata } from "next";
import Link from "next/link";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Journal</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">Notes on planning a week</h1>
      <p className="mt-4 text-muted">These articles explain the product. They are not the posts on a creator&apos;s calendar.</p>
      <div className="mt-8 grid gap-4">
        {posts.map((post) => (
          <article key={post.id} className={panelClass}>
            <p className="text-sm text-muted">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2 className="mt-1 font-display text-3xl">
              <Link className="text-ink" href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
