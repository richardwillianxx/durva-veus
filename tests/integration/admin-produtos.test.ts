import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { auditLogs, productVariants, stockAdjustments } from "@/server/db/schema";
import { adjustStock, updateProduct } from "@/server/modules/admin/products";
import { findRedirect } from "@/server/modules/catalogo/queries";
import { resetDb, seedAdmin, seedVariant } from "./helpers";

let ADMIN = "";

describe("RN-08-004 ajuste de estoque", () => {
  beforeEach(async () => {
    await resetDb();
    ADMIN = await seedAdmin();
  });

  it("deve baixar venda presencial com motivo e auditoria", async () => {
    const { variant } = await seedVariant({ stock: 3 });
    expect(
      await adjustStock(ADMIN, { variantId: variant.id, delta: -2, reason: "Venda presencial" }),
    ).toEqual({ ok: true });
    const [v] = await db.select().from(productVariants).where(eq(productVariants.id, variant.id));
    expect(v!.stock).toBe(1);
    expect(await db.select().from(stockAdjustments)).toHaveLength(1);
    const logs = await db.select().from(auditLogs);
    expect(logs[0]).toMatchObject({ action: "stock.adjust", actorId: ADMIN });
  });

  it("não deve deixar estoque negativo", async () => {
    const { variant } = await seedVariant({ stock: 1 });
    const r = await adjustStock(ADMIN, { variantId: variant.id, delta: -2, reason: "Venda presencial" });
    expect(r.ok).toBe(false);
    expect(await db.select().from(stockAdjustments)).toHaveLength(0);
  });
});

describe("RN-01-004 mudança de slug", () => {
  beforeEach(async () => {
    await resetDb();
    ADMIN = await seedAdmin();
  });

  it("deve redirecionar o slug antigo para o novo", async () => {
    const { product, category } = await seedVariant();
    const old = product.slug;
    await updateProduct(ADMIN, product.id, {
      categoryId: category.id,
      name: product.name,
      slug: "veu-novo-nome",
      description: "",
      careInstructions: "",
      seoTitle: null,
      seoDescription: null,
      isPublished: true,
    });
    expect(await findRedirect(old)).toBe("veu-novo-nome");
  });
});
