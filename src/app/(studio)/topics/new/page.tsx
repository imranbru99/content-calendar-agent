import type { Metadata } from "next";
import { TopicEditor } from "@/components/catalog-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "New topic" };

export default function Page({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return <TopicEditor searchParams={searchParams} desk={false} />;
}
