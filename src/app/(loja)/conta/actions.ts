"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { addressSchema, nameSchema, onlyDigits } from "@/lib/validation";
import { deleteAddress, saveAddress, setDefaultAddress } from "@/server/modules/contas/addresses";
import { auth } from "@/server/auth";
import { requireCustomer } from "@/server/auth/guards";
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { hashIp } from "@/server/lib/crypto";
import { clientIp } from "@/server/lib/request";
import { deleteMyAccount, setNewsletterConsent, updateProfile } from "@/server/modules/contas/lgpd";
import { eq } from "drizzle-orm";

const profileSchema = z.object({
  name: nameSchema,
  phone: z
    .string()
    .transform(onlyDigits)
    .refine((v) => v === "" || /^[1-9]{2}9?\d{8}$/.test(v), "Celular com DDD inválido.")
    .transform((v) => v || null),
});

export async function updateProfileAction(input: unknown) {
  const { userId } = await requireCustomer();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  await updateProfile(userId, parsed.data);
  revalidatePath("/conta/dados");
  return { ok: true as const };
}

export async function setNewsletterAction(granted: boolean) {
  const { userId } = await requireCustomer();
  const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId));
  await setNewsletterConsent(userId, u!.email, granted === true, hashIp(await clientIp()));
  revalidatePath("/conta/dados");
  return { ok: true as const };
}

/** Exclusão de conta (RN-06-002): exige digitar EXCLUIR e a senha atual. */
export async function deleteAccountAction(input: unknown) {
  const { userId } = await requireCustomer();
  const parsed = z
    .object({ confirm: z.literal("EXCLUIR"), password: z.string().min(1).max(128) })
    .safeParse(input);
  if (!parsed.success) return { ok: false as const, message: "Digite EXCLUIR e sua senha para confirmar." };
  const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId));
  try {
    await auth.api.signInEmail({
      body: { email: u!.email, password: parsed.data.password },
      headers: await headers(),
    });
  } catch {
    return { ok: false as const, message: "Senha incorreta." };
  }
  await deleteMyAccount(userId);
  return { ok: true as const };
}

export async function saveAddressAction(input: unknown, id?: string) {
  const { userId } = await requireCustomer();
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Endereço inválido." };
  if (id !== undefined && !z.uuid().safeParse(id).success)
    return { ok: false as const, message: "Endereço inválido." };
  const r = await saveAddress(userId, parsed.data, id);
  revalidatePath("/conta/dados");
  return r;
}

export async function deleteAddressAction(id: string) {
  const { userId } = await requireCustomer();
  if (!z.uuid().safeParse(id).success) return { ok: false as const };
  await deleteAddress(userId, id);
  revalidatePath("/conta/dados");
  return { ok: true as const };
}

export async function setDefaultAddressAction(id: string) {
  const { userId } = await requireCustomer();
  if (!z.uuid().safeParse(id).success) return { ok: false as const };
  await setDefaultAddress(userId, id);
  revalidatePath("/conta/dados");
  return { ok: true as const };
}
