import type { Metadata } from "next";
import { PostList } from "@/components/post-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "Posts" };

export default function Page({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return <PostList searchParams={searchParams} desk={false} />;
}
