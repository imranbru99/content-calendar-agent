import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { panelClass, tableClass, tableWrap } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Public site"
        title="Journal"
        lede="These articles are marketing pages. They are not the posts on a creator's calendar."
        action={<Link className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 text-sm font-semibold text-brand-ink" href="/admin/blog/new">New article</Link>}
      />
      <div className={`${panelClass} ${tableWrap}`}>
        <table className={tableClass}>
          <thead className="border-b border-line text-muted">
            <tr>
              <th className="px-2 py-2 font-semibold">Title</th>
              <th className="px-2 py-2 font-semibold">Date</th>
              <th className="px-2 py-2 font-semibold">State</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-b border-line last:border-0">
                <td className="px-2 py-3">
                  <Link className="font-semibold text-brand" href={`/admin/blog/${post.id}`}>{post.title}</Link>
                  <p className="text-muted">{post.slug}</p>
                </td>
                <td className="px-2 py-3">{formatDay(post.publishedAt)}</td>
                <td className="px-2 py-3">{post.published ? "Published" : "Draft"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
