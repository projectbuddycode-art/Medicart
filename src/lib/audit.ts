import "server-only";
import type { AuditAction } from "@prisma/client";
import { prisma } from "./db";
import type { SessionUser } from "./session";

export async function writeAudit(input: {
  actor?: SessionUser | null;
  action: AuditAction;
  entity: string;
  entityId?: string;
  detail?: string;
  ip?: string;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: input.actor?.id,
      actorEmail: input.actor?.email ?? "",
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? "",
      detail: input.detail ?? "",
      ip: input.ip ?? "",
    },
  });
}
