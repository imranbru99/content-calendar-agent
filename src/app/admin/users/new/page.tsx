import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { panelClass } from "@/components/styles";
import { PageHeader } from "@/components/ui";
import { UserForm } from "@/components/user-form";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New user" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="Directory" title="New user" lede="New accounts start active. Editors cannot assign the admin role." />
      <div className={`${panelClass} max-w-xl`}>
        <UserForm actor={actor} roles={roles} />
      </div>
    </>
  );
}
