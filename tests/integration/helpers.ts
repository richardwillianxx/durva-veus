import { sql } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";
import { db } from "@/server/db";
import { categories, products, productVariants, users } from "@/server/db/schema";

/** Limpa todas as tabelas. Desliga triggers só na sessão do teste (tabelas só de inclusão). */
export async function resetDb() {
  await db.transaction(async (tx) => {
    await tx.execute(sql`set local session_replication_role = replica`);
    const { rows } = await tx.execute<{ tablename: string }>(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    const list = rows.map((r) => `"${r.tablename}"`).join(", ");
    if (list) await tx.execute(sql.raw(`truncate ${list} restart identity cascade`));
  });
}

export async function seedVariant(opts: { priceCents?: number; stock?: number; published?: boolean } = {}) {
  const suffix = uuidv7().slice(-8);
  const [cat] = await db
    .insert(categories)
    .values({ name: "Missa", slug: `missa-${suffix}` })
    .returning();
  const [product] = await db
    .insert(products)
    .values({
      categoryId: cat!.id,
      name: "Véu Mantilha Renda",
      slug: `veu-${suffix}`,
      isPublished: opts.published ?? true,
    })
    .returning();
  const [variant] = await db
    .insert(productVariants)
    .values({
      productId: product!.id,
      color: "Branco",
      size: "Médio",
      sku: `SKU-${suffix}`,
      priceCents: opts.priceCents ?? 18990,
      stock: opts.stock ?? 5,
      weightGrams: 150,
      lengthCm: 25,
      widthCm: 20,
      heightCm: 3,
    })
    .returning();
  return { category: cat!, product: product!, variant: variant! };
}

export async function seedAdmin() {
  const [u] = await db
    .insert(users)
    .values({
      name: "Dona Durva",
      email: `dona-${uuidv7().slice(-6)}@durvaveus.com.br`,
      role: "admin",
      twoFactorEnabled: true,
      emailVerified: true,
    })
    .returning();
  return u!.id;
}
