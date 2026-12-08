"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/server/auth/guards";
import { decideCustomer } from "@/server/auth/policy";
import { hashIp } from "@/server/lib/crypto";
import { rateLimit } from "@/server/lib/rate-limit";
import { clientIp } from "@/server/lib/request";
import { createStockAlert, stockAlertSchema, toggleFavorite } from "@/server/modules/avaliacoes/reviews";

export async function toggleFavoriteAction(productId: unknown) {
  const id = z.uuid().safeParse(productId);
  if (!id.success) return { ok: false as const, needsLogin: false };
  const session = await getSession();
  const decision = decideCustomer(session?.user);
  if (!decision.ok) return { ok: false as const, needsLogin: true };
  const favorite = await toggleFavorite(decision.userId, id.data);
  revalidatePath("/conta/favoritos");
  return { ok: true as const, favorite };
}

export async function createStockAlertAction(input: unknown) {
  const parsed = stockAlertSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  const ip = await clientIp();
  if (!rateLimit(`aviseme:${ip}`, 5, 10 * 60_000))
    return { ok: false as const, message: "Muitas tentativas. Aguarde." };
  const session = await getSession();
  return createStockAlert(parsed.data, session?.user.id ?? null, hashIp(ip));
}
