import type { Metadata } from "next";
import { PostEditor } from "@/components/post-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "Edit post" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  const { id } = await params;
  return <PostEditor id={id} searchParams={searchParams} desk={false} />;
}
