import { and, desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/server/db";
import {
  accounts,
  addresses,
  auditLogs,
  consents,
  dataRequests,
  favorites,
  orderItems,
  orders,
  reviews,
  sessions,
  stockAlerts,
  twoFactors,
  users,
  type AddressSnapshot,
} from "@/server/db/schema";
import { commerce } from "@/lib/config";

/** Pedidos da titular: vinculados à conta ou feitos sem conta com o mesmo e-mail (já verificado). */
function ownOrdersFilter(userId: string, email: string) {
  return or(eq(orders.userId, userId), eq(orders.customerEmail, email));
}

/** "Baixar meus dados" (RN-06-003): JSON só com dados da própria titular. */
export async function exportMyData(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) throw new Error("Conta não encontrada.");
  const myOrders = await db
    .select()
    .from(orders)
    .where(ownOrdersFilter(userId, user.email))
    .orderBy(desc(orders.createdAt));
  const items = myOrders.length
    ? await db
        .select()
        .from(orderItems)
        .where(
          inArray(
            orderItems.orderId,
            myOrders.map((o) => o.id),
          ),
        )
    : [];
  const [addr, cons, revs, favs] = await Promise.all([
    db.select().from(addresses).where(eq(addresses.userId, userId)),
    db
      .select()
      .from(consents)
      .where(or(eq(consents.userId, userId), eq(consents.email, user.email))),
    db.select().from(reviews).where(eq(reviews.userId, userId)),
    db.select().from(favorites).where(eq(favorites.userId, userId)),
  ]);
  await db.insert(dataRequests).values({ userId, type: "export", status: "done", completedAt: new Date() });

  return {
    geradoEm: new Date().toISOString(),
    conta: {
      nome: user.name,
      email: user.email,
      celular: user.phone,
      cpf: user.cpf,
      criadaEm: user.createdAt,
    },
    enderecos: addr.map((a) => ({ ...a, userId: undefined })),
    pedidos: myOrders.map((o) => ({
      numero: o.orderNumber,
      situacao: o.status,
      criadoEm: o.createdAt,
      nome: o.customerName,
      email: o.customerEmail,
      celular: o.customerPhone,
      cpf: o.customerCpf,
      endereco: o.shippingAddress,
      entrega: o.shippingServiceName,
      totalCentavos: o.totalCents,
      mensagemPresente: o.giftMessage,
      itens: items
        .filter((i) => i.orderId === o.id)
        .map((i) => ({
          veu: i.productName,
          variacao: i.variantLabel,
          quantidade: i.quantity,
          precoCentavos: i.unitPriceCents,
        })),
    })),
    consentimentos: cons.map((c) => ({
      tipo: c.type,
      concedido: c.granted,
      versaoPolitica: c.policyVersion,
      em: c.createdAt,
    })),
    avaliacoes: revs.map((r) => ({ nota: r.rating, texto: r.text, situacao: r.status, em: r.createdAt })),
    favoritos: favs.map((f) => ({ produtoId: f.productId, em: f.createdAt })),
  };
}

const ANON = "anonimizado";

/**
 * Exclusão de conta (RN-06-002, TO-15): apaga o que é só da conta e anonimiza o resto.
 * Pedidos e pagamentos ficam (obrigação fiscal/CDC), sem nome, e-mail, telefone, CPF ou endereço.
 */
export async function deleteMyAccount(userId: string) {
  await db.transaction(async (tx) => {
    const [user] = await tx.select().from(users).where(eq(users.id, userId)).for("update");
    if (!user || user.isAnonymized) return;
    const anonEmail = `excluida-${user.id}@anonimizado.invalid`;

    const myOrders = await tx.select().from(orders).where(ownOrdersFilter(userId, user.email));
    for (const o of myOrders) {
      const addr: AddressSnapshot | null = o.shippingAddress
        ? {
            recipientName: ANON,
            zipCode: `${o.shippingAddress.zipCode.slice(0, 5)}000`,
            street: ANON,
            number: "-",
            district: ANON,
            city: o.shippingAddress.city,
            state: o.shippingAddress.state,
          }
        : null;
      await tx
        .update(orders)
        .set({
          customerName: "Cliente anonimizada",
          customerEmail: anonEmail,
          customerPhone: "00000000000",
          customerCpf: "00000000000",
          shippingAddress: addr,
          giftMessage: null,
          guestAccessTokenHash: null,
          guestAccessExpiresAt: null,
        })
        .where(eq(orders.id, o.id));
    }

    await tx
      .update(reviews)
      .set({ displayName: "Cliente", photoUrl: null, userId: null })
      .where(eq(reviews.userId, userId));
    await tx.delete(stockAlerts).where(eq(stockAlerts.email, user.email));
    // Consentimentos são prova: ficam, mas sem o e-mail; registra a revogação.
    await tx
      .update(consents)
      .set({ email: null })
      .where(or(eq(consents.userId, userId), eq(consents.email, user.email)));
    await tx
      .insert(consents)
      .values(
        (["newsletter", "stock_alert"] as const).map((type) => ({
          userId,
          type,
          granted: false,
          policyVersion: commerce.policyVersion,
        })),
      );
    await tx.delete(addresses).where(eq(addresses.userId, userId));
    await tx.delete(favorites).where(eq(favorites.userId, userId));
    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await tx.delete(accounts).where(eq(accounts.userId, userId));
    await tx.delete(twoFactors).where(eq(twoFactors.userId, userId));
    await tx
      .update(users)
      .set({
        name: "Conta excluída",
        email: anonEmail,
        phone: null,
        cpf: null,
        image: null,
        emailVerified: false,
        isAnonymized: true,
      })
      .where(eq(users.id, userId));
    await tx.insert(dataRequests).values({ userId, type: "delete", status: "done", completedAt: new Date() });
    await tx
      .insert(auditLogs)
      .values({ actorId: userId, action: "account.delete", entity: "user", entityId: userId });
  });
}

/** Correção de dados (LGPD art. 18, III). */
export async function updateProfile(userId: string, data: { name: string; phone: string | null }) {
  await db
    .update(users)
    .set({ name: data.name, phone: data.phone })
    .where(and(eq(users.id, userId), eq(users.isAnonymized, false)));
}

export async function currentNewsletterConsent(userId: string, email: string): Promise<boolean> {
  const [last] = await db
    .select({ granted: consents.granted })
    .from(consents)
    .where(and(eq(consents.type, "newsletter"), or(eq(consents.userId, userId), eq(consents.email, email))))
    .orderBy(desc(consents.createdAt))
    .limit(1);
  return last?.granted ?? false;
}

export async function setNewsletterConsent(userId: string, email: string, granted: boolean, ipHash: string) {
  await db
    .insert(consents)
    .values({ userId, email, type: "newsletter", granted, policyVersion: commerce.policyVersion, ipHash });
}
