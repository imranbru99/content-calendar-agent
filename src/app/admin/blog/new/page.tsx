import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { panelClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { BlogForm } from "@/components/blog-form";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New article" };

export default async function NewBlogPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Journal" title="New article" lede="Separate paragraphs with a blank line." />
      <div className={panelClass}>
        <BlogForm />
      </div>
    </>
  );
}
