import type { Metadata } from "next";
import { TopicList } from "@/components/catalog-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "Topics" };

export default function Page({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return <TopicList searchParams={searchParams} desk={false} />;
}
