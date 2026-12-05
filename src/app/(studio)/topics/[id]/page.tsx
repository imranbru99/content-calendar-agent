import type { Metadata } from "next";
import { TopicEditor } from "@/components/catalog-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "Topic" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  const { id } = await params;
  return <TopicEditor id={id} searchParams={searchParams} desk={false} />;
}
