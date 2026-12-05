import type { Metadata } from "next";
import { ChannelEditor } from "@/components/catalog-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "Channel" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<PageQuery> }) {
  const { id } = await params;
  return <ChannelEditor id={id} searchParams={searchParams} />;
}
