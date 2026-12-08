import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Cliente mínimo da API de pagamentos do Mercado Pago (AT-05). Nenhum dado de cartão passa por aqui: só o token. */

const API = "https://api.mercadopago.com";

export class MercadoPagoError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
  }
}

const paymentSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(String),
  status: z.string(),
  status_detail: z.string().nullish(),
  transaction_amount: z.number(),
  external_reference: z.string().nullish(),
  installments: z.number().nullish(),
  date_of_expiration: z.string().nullish(),
  point_of_interaction: z
    .object({
      transaction_data: z
        .object({ qr_code: z.string().nullish(), qr_code_base64: z.string().nullish() })
        .nullish(),
    })
    .nullish(),
});
export type MpPayment = z.infer<typeof paymentSchema>;

function token(): string {
  const t = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!t) throw new MercadoPagoError("MERCADO_PAGO_ACCESS_TOKEN não configurado.");
  return t;
}

async function call(path: string, init: RequestInit & { idempotencyKey?: string } = {}): Promise<unknown> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      ...(init.idempotencyKey ? { "X-Idempotency-Key": init.idempotencyKey } : {}),
    },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  }).catch((err: unknown) => {
    throw new MercadoPagoError(`Falha de conexão com o Mercado Pago: ${(err as Error).name}`);
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new MercadoPagoError(`Mercado Pago respondeu ${res.status}`, res.status);
  return body;
}

/** Centavos → número em reais com 2 casas (formato exigido pela API). */
export function centsToAmount(cents: number): number {
  return Number((cents / 100).toFixed(2));
}

/** Reais da API → centavos (arredonda para o centavo mais próximo; a API usa 2 casas). */
export function amountToCents(amount: number): number {
  return Math.round(amount * 100);
}

export type CreatePaymentInput = {
  orderId: string;
  amountCents: number;
  description: string;
  payer: { email: string; firstName: string; lastName: string; cpf: string };
  notificationUrl?: string;
} & (
  | { method: "pix"; expiresAt: Date }
  | { method: "card"; token: string; paymentMethodId: string; issuerId?: string; installments: number }
);

export async function createPayment(input: CreatePaymentInput): Promise<MpPayment> {
  const base = {
    transaction_amount: centsToAmount(input.amountCents),
    description: input.description,
    external_reference: input.orderId,
    notification_url: input.notificationUrl,
    statement_descriptor: "DURVA VEUS",
    payer: {
      email: input.payer.email,
      first_name: input.payer.firstName,
      last_name: input.payer.lastName,
      identification: { type: "CPF", number: input.payer.cpf },
    },
  };
  const body =
    input.method === "pix"
      ? { ...base, payment_method_id: "pix", date_of_expiration: input.expiresAt.toISOString() }
      : {
          ...base,
          token: input.token,
          payment_method_id: input.paymentMethodId,
          issuer_id: input.issuerId,
          installments: input.installments,
        };
  // A chave de idempotência é o ID do pedido: reenviar não cobra duas vezes.
  const raw = await call("/v1/payments", {
    method: "POST",
    body: JSON.stringify(body),
    idempotencyKey: `order-${input.orderId}`,
  });
  return paymentSchema.parse(raw);
}

export async function getPayment(paymentId: string): Promise<MpPayment> {
  if (!/^\d+$/.test(paymentId)) throw new MercadoPagoError("ID de pagamento inválido.");
  return paymentSchema.parse(await call(`/v1/payments/${paymentId}`));
}

export async function refundPayment(paymentId: string, idempotencyKey: string): Promise<{ status: string }> {
  if (!/^\d+$/.test(paymentId)) throw new MercadoPagoError("ID de pagamento inválido.");
  const raw = await call(`/v1/payments/${paymentId}/refunds`, { method: "POST", body: "{}", idempotencyKey });
  return z.object({ status: z.string() }).parse(raw);
}

/**
 * Valida o cabeçalho x-signature do webhook (RN-03-001, SEG-26).
 * Manifesto: `id:<data.id>;request-id:<x-request-id>;ts:<ts>;` assinado com HMAC-SHA256.
 */
export function verifyWebhookSignature(args: {
  signature: string | null;
  requestId: string | null;
  dataId: string | null;
  secret: string;
  nowMs?: number;
  toleranceMs?: number;
}): boolean {
  if (!args.signature || !args.dataId || !args.secret) return false;
  const parts = Object.fromEntries(
    args.signature.split(",").map((p) => {
      const [k, ...v] = p.trim().split("=");
      return [k, v.join("=")];
    }),
  );
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1 || !/^[0-9a-f]+$/i.test(v1)) return false;

  const tsMs = Number(ts) < 1e12 ? Number(ts) * 1000 : Number(ts);
  const tolerance = args.toleranceMs ?? 10 * 60_000;
  if (!Number.isFinite(tsMs) || Math.abs((args.nowMs ?? Date.now()) - tsMs) > tolerance) return false;

  const id = /^[a-z0-9]+$/i.test(args.dataId) ? args.dataId.toLowerCase() : args.dataId;
  let manifest = `id:${id};`;
  if (args.requestId) manifest += `request-id:${args.requestId};`;
  manifest += `ts:${ts};`;
  const expected = createHmac("sha256", args.secret).update(manifest).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(v1, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
