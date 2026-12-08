import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { webhookEvents } from "@/server/db/schema";
import { getPayment, MercadoPagoError, verifyWebhookSignature } from "@/server/integrations/mercado-pago";
import { onOrderPaid } from "@/server/modules/notificacoes/pedidos";
import { applyPaymentUpdate } from "./payment-sync";

export type WebhookDeps = {
  getPayment?: typeof getPayment;
  onPaid?: (orderId: string) => Promise<void>;
  secret?: string;
  nowMs?: number;
};

/**
 * Webhook do Mercado Pago (RN-03-001, RN-03-002, TO-02, TO-04).
 * 1. Assinatura inválida → 401, nada muda.  2. Evento repetido → 200, nada muda.
 * 3. A fonte da verdade é a consulta à API, não o corpo da notificação.
 */
export async function handleMercadoPagoWebhook(req: Request, deps: WebhookDeps = {}): Promise<Response> {
  const url = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as {
    id?: string | number;
    type?: string;
    action?: string;
    data?: { id?: string | number };
  };
  const dataId =
    url.searchParams.get("data.id") ?? (body.data?.id !== undefined ? String(body.data.id) : null);
  const type = url.searchParams.get("type") ?? body.type ?? "";
  const requestId = req.headers.get("x-request-id");

  const secret = deps.secret ?? process.env.MERCADO_PAGO_WEBHOOK_SECRET ?? "";
  const valid = verifyWebhookSignature({
    signature: req.headers.get("x-signature"),
    requestId,
    dataId,
    secret,
    nowMs: deps.nowMs,
  });
  if (!valid) return Response.json({ error: "assinatura inválida" }, { status: 401 });
  if (type !== "payment" || !dataId) return Response.json({ ok: true, ignored: true });

  const eventId = `${type}:${dataId}:${body.action ?? ""}:${body.id ?? requestId ?? ""}`;
  const [inserted] = await db
    .insert(webhookEvents)
    .values({
      provider: "mercado_pago",
      providerEventId: eventId,
      type: `${type}.${body.action ?? ""}`,
      resourceId: dataId,
    })
    .onConflictDoNothing()
    .returning({ id: webhookEvents.id });
  if (!inserted) {
    const [prev] = await db
      .select({ status: webhookEvents.status })
      .from(webhookEvents)
      .where(and(eq(webhookEvents.provider, "mercado_pago"), eq(webhookEvents.providerEventId, eventId)));
    // Já processado: não repete efeito. Se falhou antes, deixa o Mercado Pago reenviar.
    if (prev?.status !== "failed") return Response.json({ ok: true, duplicate: true });
  }
  const eventRowFilter = and(
    eq(webhookEvents.provider, "mercado_pago"),
    eq(webhookEvents.providerEventId, eventId),
  );

  try {
    const mp = await (deps.getPayment ?? getPayment)(dataId);
    const outcome = await applyPaymentUpdate(mp);
    await db
      .update(webhookEvents)
      .set({ status: outcome.kind === "updated" ? "processed" : "ignored", processedAt: new Date() })
      .where(eventRowFilter);
    if (outcome.kind === "updated" && outcome.paid)
      await (deps.onPaid ?? onOrderPaid)(outcome.orderId).catch(() => {});
    return Response.json({ ok: true });
  } catch (err) {
    await db.update(webhookEvents).set({ status: "failed" }).where(eventRowFilter);
    // 5xx faz o Mercado Pago tentar de novo mais tarde.
    const status = err instanceof MercadoPagoError ? 502 : 500;
    console.error(`[webhook mercado-pago] falha ao processar evento: ${(err as Error).name}`);
    return Response.json({ error: "falha temporária" }, { status });
  }
}
