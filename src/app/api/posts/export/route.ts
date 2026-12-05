import { NextResponse } from "next/server";
import { csvEscape } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { dateInputValue } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !can(user, "export.posts")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const rows = await prisma.post.findMany({
    include: { channel: true, topic: true, owner: true },
    orderBy: { scheduledFor: "asc" },
  });
  const header = ["scheduledFor", "channel", "topic", "status", "title", "audience", "owner"];
  const lines = [header.join(",")];
  for (const row of rows) {
    lines.push(
      [
        csvEscape(dateInputValue(row.scheduledFor)),
        csvEscape(row.channel.name),
        csvEscape(row.topic.name),
        csvEscape(row.status),
        csvEscape(row.title),
        csvEscape(row.audience),
        csvEscape(row.owner.email),
      ].join(","),
    );
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="posts.csv"',
    },
  });
}
