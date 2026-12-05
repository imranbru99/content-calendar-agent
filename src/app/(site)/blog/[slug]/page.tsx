import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-sm text-muted">{formatDay(post.publishedAt)} · {post.authorName}</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">{post.title}</h1>
      <p className="mt-4 text-lg text-muted">{post.excerpt}</p>
      <div className="mt-8">
        <ArticleBody content={post.content} />
      </div>
    </article>
  );
}
