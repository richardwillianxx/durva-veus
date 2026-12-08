"use server";

import { cartLinesSchema, deliveryOptions, priceCart, zipSchema } from "@/server/modules/pedidos/pricing";
import { rateLimit } from "@/server/lib/rate-limit";
import { clientIp } from "@/server/lib/request";

/** Recalcula o carrinho no servidor (RN-02-001). */
export async function priceCartAction(input: unknown) {
  const parsed = cartLinesSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Carrinho inválido." };
  return { ok: true as const, cart: await priceCart(parsed.data) };
}

/** Cota o frete no servidor (RN-04-001). Limite por IP para não esgotar a API (SEG-11). */
export async function quoteShippingAction(zipInput: unknown, linesInput: unknown) {
  const zip = zipSchema.safeParse(zipInput);
  if (!zip.success) return { ok: false as const, error: "Informe um CEP com 8 dígitos." };
  const lines = cartLinesSchema.safeParse(linesInput);
  if (!lines.success) return { ok: false as const, error: "Carrinho inválido." };
  if (!rateLimit(`frete:${await clientIp()}`, 20, 60_000)) {
    return { ok: false as const, error: "Muitas cotações seguidas. Aguarde um minuto." };
  }
  const cart = await priceCart(lines.data);
  if (cart.lines.length === 0) return { ok: false as const, error: "Nenhum item disponível no carrinho." };
  const result = await deliveryOptions(zip.data, cart.lines);
  return { ok: true as const, ...result };
}
