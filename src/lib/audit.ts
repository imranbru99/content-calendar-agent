import { prisma } from "@/lib/db";

export async function writeAudit(
  actorId: string | null,
  action: string,
  entity: string,
  entityId: string | null,
  detail: string,
) {
  await prisma.auditLog.create({
    data: { actorId, action, entity, entityId, detail: detail.slice(0, 2000) },
  });
}
