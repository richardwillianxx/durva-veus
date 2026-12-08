/**
 * Dados de exemplo para desenvolvimento (nunca em produção).
 * Os véus reais, fotos e preços vêm da dona (PD-03).
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/server/db/schema";

const { categories, products, productVariants } = schema;

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Seed de exemplo não roda em produção.");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const db = drizzle({ client: pool, schema, casing: "snake_case" });

  const cats = await db
    .insert(categories)
    .values([
      { name: "Missa", slug: "missa", sortOrder: 1, description: "Mantilhas e véus para a Santa Missa." },
      { name: "Noivas", slug: "noivas", sortOrder: 2, description: "Véus para o grande dia." },
      {
        name: "Primeira comunhão",
        slug: "primeira-comunhao",
        sortOrder: 3,
        description: "Véus delicados para a primeira comunhão.",
      },
      { name: "Infantil", slug: "infantil", sortOrder: 4, description: "Véus para as pequenas." },
    ])
    .onConflictDoNothing()
    .returning();
  const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  if (!bySlug.missa) {
    console.log("Seed já aplicado.");
    await pool.end();
    return;
  }

  const items = [
    {
      cat: "missa",
      name: "Mantilha Renda Chantilly",
      slug: "mantilha-renda-chantilly",
      price: 18990,
      colors: ["Branco", "Preto"],
    },
    {
      cat: "missa",
      name: "Véu Tule Bordado",
      slug: "veu-tule-bordado",
      price: 12990,
      colors: ["Off-white", "Preto"],
    },
    {
      cat: "noivas",
      name: "Véu de Noiva Catedral",
      slug: "veu-noiva-catedral",
      price: 49990,
      colors: ["Off-white"],
    },
    {
      cat: "primeira-comunhao",
      name: "Véu Comunhão Flores",
      slug: "veu-comunhao-flores",
      price: 9990,
      colors: ["Branco"],
    },
    {
      cat: "infantil",
      name: "Véu Infantil Laço",
      slug: "veu-infantil-laco",
      price: 7990,
      colors: ["Branco", "Rosa"],
    },
  ];
  for (const [i, it] of items.entries()) {
    const [p] = await db
      .insert(products)
      .values({
        categoryId: bySlug[it.cat]!,
        name: it.name,
        slug: it.slug,
        description: "[Descrição real do véu — PD-03]. Tecido leve, acabamento delicado.",
        careInstructions: "Lavar à mão em água fria. Não torcer. Secar à sombra.",
        isPublished: true,
      })
      .returning();
    for (const color of it.colors) {
      for (const [j, size] of ["Médio", "Grande"].entries()) {
        await db.insert(productVariants).values({
          productId: p!.id,
          color,
          size,
          sku: `${it.slug}-${color}-${size}`
            .toUpperCase()
            .normalize("NFD")
            .replace(/[^\w-]/g, ""),
          priceCents: it.price + j * 2000,
          stock: i === 4 && color === "Rosa" ? 0 : 5,
          weightGrams: 150,
          lengthCm: 25,
          widthCm: 20,
          heightCm: 3,
        });
      }
    }
  }
  console.log("Seed de exemplo aplicado.");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
