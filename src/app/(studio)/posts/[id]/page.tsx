import type { Metadata } from "next";
import { PostDetail } from "@/components/post-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "Post" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  const { id } = await params;
  return <PostDetail id={id} searchParams={searchParams} desk={false} />;
}
