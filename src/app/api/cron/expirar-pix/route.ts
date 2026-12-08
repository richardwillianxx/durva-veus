import { timingSafeEqual } from "node:crypto";
import { expireStalePix } from "@/server/modules/pedidos/expire-pix";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Chamado a cada 5 minutos pela tarefa agendada do Coolify (curl com Authorization: Bearer CRON_SECRET). */
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "não autorizado" }, { status: 401 });
  return Response.json(await expireStalePix());
}
