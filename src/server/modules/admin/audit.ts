import type { Db, Tx } from "@/server/db";
import { auditLogs } from "@/server/db/schema";

const SENSITIVE = /cpf|email|phone|celular|address|endereco|token|password|senha|secret/i;

/** Remove dados pessoais e segredos antes de gravar na auditoria (SEG-22). */
export function sanitize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, SENSITIVE.test(k) ? "[removido]" : sanitize(v)]),
    );
  }
  return value;
}

export async function audit(
  tx: Tx | Db,
  entry: {
    actorId: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    before?: unknown;
    after?: unknown;
  },
) {
  await tx.insert(auditLogs).values({
    actorId: entry.actorId,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId ?? null,
    before: entry.before === undefined ? null : sanitize(entry.before),
    after: entry.after === undefined ? null : sanitize(entry.after),
  });
}
