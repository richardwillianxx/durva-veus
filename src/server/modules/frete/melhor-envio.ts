import { z } from "zod";

/** Cliente da cotação do Melhor Envio (AT-06, RN-04-001). */

export type ShippingPackageItem = {
  id: string;
  widthCm: number;
  heightCm: number;
  lengthCm: number;
  weightGrams: number;
  unitPriceCents: number;
  quantity: number;
};

export type ShippingOption = {
  serviceId: number;
  name: string;
  company: string;
  priceCents: number;
  deliveryDays: number;
};

const quoteResponse = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    price: z.union([z.string(), z.number()]).optional(),
    custom_price: z.union([z.string(), z.number()]).optional(),
    delivery_time: z.number().optional(),
    custom_delivery_time: z.number().optional(),
    error: z.string().optional(),
    company: z.object({ name: z.string() }).optional(),
  }),
);

export class ShippingUnavailableError extends Error {}

export function melhorEnvioBaseUrl(): string {
  return process.env.MELHOR_ENVIO_SANDBOX === "false"
    ? "https://melhorenvio.com.br"
    : "https://sandbox.melhorenvio.com.br";
}

/** "23,45" ou "23.45" (reais, formato da API) → centavos, sem ponto flutuante. */
export function reaisToCents(value: string | number): number {
  const s = String(value).trim().replace(",", ".");
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new Error(`valor inválido do Melhor Envio: ${value}`);
  return Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0"));
}

export async function quoteMelhorEnvio(
  toZip: string,
  items: ShippingPackageItem[],
  opts: { timeoutMs?: number } = {},
): Promise<ShippingOption[]> {
  const token = process.env.MELHOR_ENVIO_TOKEN;
  const fromZip = process.env.STORE_ORIGIN_ZIP;
  if (!token || !fromZip) throw new ShippingUnavailableError("Melhor Envio não configurado.");

  const res = await fetch(`${melhorEnvioBaseUrl()}/api/v2/me/shipment/calculate`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "User-Agent": `Durva Veus (${process.env.NEXT_PUBLIC_STORE_EMAIL ?? "contato@durvaveus.com.br"})`,
    },
    body: JSON.stringify({
      from: { postal_code: fromZip },
      to: { postal_code: toZip },
      products: items.map((i) => ({
        id: i.id,
        width: i.widthCm,
        height: i.heightCm,
        length: i.lengthCm,
        weight: i.weightGrams / 1000,
        insurance_value: i.unitPriceCents / 100,
        quantity: i.quantity,
      })),
      options: { receipt: false, own_hand: false },
      services: process.env.MELHOR_ENVIO_SERVICE_IDS || undefined,
    }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 8000),
    cache: "no-store",
  }).catch((err: unknown) => {
    throw new ShippingUnavailableError(`Falha de conexão com o Melhor Envio: ${(err as Error).name}`);
  });

  if (!res.ok) throw new ShippingUnavailableError(`Melhor Envio respondeu ${res.status}`);
  const parsed = quoteResponse.safeParse(await res.json());
  if (!parsed.success) throw new ShippingUnavailableError("Resposta inesperada do Melhor Envio.");

  return parsed.data
    .filter((s) => !s.error && (s.custom_price ?? s.price) !== undefined)
    .map((s) => ({
      serviceId: s.id,
      name: s.name,
      company: s.company?.name ?? "",
      priceCents: reaisToCents(s.custom_price ?? s.price!),
      deliveryDays: s.custom_delivery_time ?? s.delivery_time ?? 0,
    }))
    .sort((a, b) => a.priceCents - b.priceCents);
}
