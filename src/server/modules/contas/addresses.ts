import { and, asc, count, desc, eq } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/server/db";
import { addresses } from "@/server/db/schema";
import type { addressSchema } from "@/lib/validation";

const MAX_ADDRESSES = 5;

/** Endereços salvos da cliente (MOD-06). Sempre filtrados pela dona (RN-06-001, TO-07). */
export async function listAddresses(userId: string) {
  return db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, userId))
    .orderBy(desc(addresses.isDefault), asc(addresses.createdAt));
}

export async function saveAddress(userId: string, input: z.infer<typeof addressSchema>, id?: string) {
  return db.transaction(async (tx) => {
    if (id) {
      const updated = await tx
        .update(addresses)
        .set(input)
        .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
        .returning({ id: addresses.id });
      return updated.length
        ? { ok: true as const }
        : { ok: false as const, message: "Endereço não encontrado." };
    }
    const [{ n } = { n: 0 }] = await tx
      .select({ n: count() })
      .from(addresses)
      .where(eq(addresses.userId, userId));
    if (n >= MAX_ADDRESSES)
      return { ok: false as const, message: `Você pode salvar até ${MAX_ADDRESSES} endereços.` };
    await tx.insert(addresses).values({ ...input, userId, isDefault: n === 0 });
    return { ok: true as const };
  });
}

export async function deleteAddress(userId: string, id: string) {
  const deleted = await db
    .delete(addresses)
    .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
    .returning({ id: addresses.id });
  return deleted.length > 0;
}

export async function setDefaultAddress(userId: string, id: string) {
  await db.transaction(async (tx) => {
    const [own] = await tx
      .select({ id: addresses.id })
      .from(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, userId)));
    if (!own) return;
    await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
    await tx.update(addresses).set({ isDefault: true }).where(eq(addresses.id, id));
  });
}
