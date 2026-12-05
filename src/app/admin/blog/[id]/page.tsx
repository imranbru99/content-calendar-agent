import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { panelClass } from "@/components/styles";
import { BlogForm } from "@/components/blog-form";
import { ConfirmDelete, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deleteBlog } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Article" };

export default async function BlogEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Journal" title={post.title} lede="Unpublishing hides the article from the public journal. It does not touch the content calendar." />
      <div className={panelClass}>
        <BlogForm post={post} />
      </div>
      <div className={`${panelClass} mt-4`}>
        <ConfirmDelete action={deleteBlog} id={post.id} label="Delete article" hint="Delete this journal article." />
      </div>
    </>
  );
}
