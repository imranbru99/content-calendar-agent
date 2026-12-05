import { Flash } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";

export async function QueryFlash({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <Flash
      error={firstQuery(query.error)}
      notice={firstQuery(query.notice)}
      processed={firstQuery(query.processed)}
      completed={firstQuery(query.completed)}
      failed={firstQuery(query.failed)}
    />
  );
}
