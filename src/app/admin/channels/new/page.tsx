import type { Metadata } from "next";
import { ChannelEditor } from "@/components/catalog-screens";
import type { PageQuery } from "@/lib/types";

export const metadata: Metadata = { title: "New channel" };

export default function Page({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return <ChannelEditor searchParams={searchParams} />;
}
