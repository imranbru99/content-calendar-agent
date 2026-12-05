import type { Metadata } from "next";
import { PostEditor } from "@/components/post-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "New post" };

export default function Page({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return <PostEditor searchParams={searchParams} desk={false} />;
}
