import { eq } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { addresses, consents, orders, payments, users } from "@/server/db/schema";
import { deleteMyAccount, exportMyData } from "@/server/modules/contas/lgpd";
import { checkoutSchema } from "@/server/modules/pedidos/checkout-schema";
import { createOrder } from "@/server/modules/pedidos/create-order";
import { requestReturn } from "@/server/modules/pedidos/returns";
import { resetDb, seedVariant } from "./helpers";

async function seedUser(email = "maria@exemplo.com") {
  const [u] = await db
    .insert(users)
    .values({ name: "Maria Silva", email, phone: "21999998888", cpf: "52998224725", emailVerified: true })
    .returning();
  return u!;
}

async function seedOrder(userId: string | null, email = "maria@exemplo.com") {
  const { variant } = await seedVariant({ stock: 10 });
  const r = await createOrder(
    checkoutSchema.parse({
      idempotencyKey: uuidv7(),
      lines: [{ variantId: variant.id, quantity: 1 }],
      customer: { name: "Maria Silva", email, phone: "21999998888", cpf: "52998224725" },
      deliveryOptionId: "me:1",
      address: {
        recipientName: "Maria Silva",
        zipCode: "20040002",
        street: "Rua A",
        number: "1",
        district: "Centro",
        city: "Rio de Janeiro",
        state: "RJ",
      },
      newsletter: true,
      payment: { method: "pix" },
    }),
    { userId, ip: "1.1.1.1" },
    {
      quote: async () => [
        { serviceId: 1, name: "PAC", company: "Correios", priceCents: 2000, deliveryDays: 5 },
      ],
      createPayment: async () => ({
        id: String(Math.floor(Math.random() * 1e9)),
        status: "pending",
        transaction_amount: 0,
      }),
    },
  );
  if (!r.ok) throw new Error(r.message);
  return r.orderId;
}

describe("LGPD: meus dados", () => {
  beforeEach(resetDb);

  it("RN-06-003 deve exportar só os dados da própria titular", async () => {
    const maria = await seedUser();
    const outra = await seedUser("outra@exemplo.com");
    await seedOrder(maria.id);
    await seedOrder(outra.id, "outra@exemplo.com");
    const data = await exportMyData(maria.id);
    expect(data.conta.email).toBe("maria@exemplo.com");
    expect(data.pedidos).toHaveLength(1);
    expect(JSON.stringify(data)).not.toContain("outra@exemplo.com");
  });

  it("TO-15 deve anonimizar dados pessoais e manter pedidos e pagamentos", async () => {
    const maria = await seedUser();
    await db.insert(addresses).values({
      userId: maria.id,
      recipientName: "Maria",
      zipCode: "20040002",
      street: "Rua A",
      number: "1",
      district: "Centro",
      city: "Rio",
      state: "RJ",
    });
    const orderId = await seedOrder(maria.id);
    const guestOrderId = await seedOrder(null); // mesmo e-mail, sem conta

    await deleteMyAccount(maria.id);

    const [u] = await db.select().from(users).where(eq(users.id, maria.id));
    expect(u).toMatchObject({ isAnonymized: true, phone: null, cpf: null });
    expect(u!.email).not.toContain("maria");
    for (const id of [orderId, guestOrderId]) {
      const [o] = await db.select().from(orders).where(eq(orders.id, id));
      expect(o!.customerEmail).not.toContain("maria");
      expect(o!.customerCpf).toBe("00000000000");
      expect(o!.customerPhone).toBe("00000000000");
      expect(JSON.stringify(o!.shippingAddress)).not.toContain("Rua A");
      expect(o!.totalCents).toBeGreaterThan(0);
    }
    expect(await db.select().from(payments)).toHaveLength(2);
    expect(await db.select().from(addresses)).toHaveLength(0);
    const cons = await db.select().from(consents);
    expect(cons.every((c) => c.email === null)).toBe(true);
  });
});

describe("TO-17 direito de arrependimento", () => {
  beforeEach(resetDb);

  async function deliveredOrder(daysAgo: number) {
    const id = await seedOrder(null);
    const deliveredAt = new Date(Date.now() - daysAgo * 86_400_000);
    await db.update(orders).set({ status: "delivered", deliveredAt }).where(eq(orders.id, id));
    return id;
  }

  it("deve aceitar dentro de 7 dias após receber", async () => {
    const id = await deliveredOrder(6);
    expect(await requestReturn(id, "Não serviu")).toEqual({ ok: true });
    const [o] = await db.select().from(orders).where(eq(orders.id, id));
    expect(o!.status).toBe("return_requested");
  });

  it("deve recusar com mensagem clara depois do prazo", async () => {
    const id = await deliveredOrder(8);
    const r = await requestReturn(id, undefined);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("7 dias");
  });

  it("deve recusar pedido ainda não entregue", async () => {
    const id = await seedOrder(null);
    expect((await requestReturn(id, undefined)).ok).toBe(false);
  });
});

describe("RN-06-001 endereços salvos", () => {
  beforeEach(resetDb);

  it("deve salvar, marcar padrão e impedir que outra cliente altere ou apague", async () => {
    const { deleteAddress, listAddresses, saveAddress, setDefaultAddress } =
      await import("@/server/modules/contas/addresses");
    const maria = await seedUser();
    const outra = await seedUser("outra@exemplo.com");
    const a = {
      recipientName: "Maria Silva",
      zipCode: "20040002",
      street: "Rua A",
      number: "1",
      district: "Centro",
      city: "Rio",
      complement: undefined,
      state: "RJ" as const,
    };
    await saveAddress(maria.id, a);
    await saveAddress(maria.id, { ...a, number: "2" });
    const list = await listAddresses(maria.id);
    expect(list.map((x) => x.isDefault)).toEqual([true, false]);
    await setDefaultAddress(maria.id, list[1]!.id);
    expect((await listAddresses(maria.id))[0]!.number).toBe("2");
    expect((await saveAddress(outra.id, { ...a, street: "Invadida" }, list[0]!.id)).ok).toBe(false);
    expect(await deleteAddress(outra.id, list[0]!.id)).toBe(false);
    await setDefaultAddress(outra.id, list[0]!.id);
    expect((await listAddresses(maria.id))[0]!.number).toBe("2");
    expect(await deleteAddress(maria.id, list[0]!.id)).toBe(true);
    for (let i = 0; i < 5; i++) await saveAddress(maria.id, { ...a, number: String(10 + i) });
    expect((await listAddresses(maria.id)).length).toBe(5);
  });
});
