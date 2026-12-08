import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { favorites } from "@/server/db/schema";
import { ProductGrid } from "@/components/loja/product-card";
import { requireCustomerPage } from "@/server/auth/guards";
import { listProducts } from "@/server/modules/catalogo/queries";

export const metadata: Metadata = { title: "Favoritos", robots: { index: false } };

/** LOJ-10. */
export default async function FavoritosPage() {
  const { userId } = await requireCustomerPage("/conta/favoritos");
  const favs = await db
    .select({ productId: favorites.productId })
    .from(favorites)
    .where(eq(favorites.userId, userId));
  const ids = new Set(favs.map((f) => f.productId));
  const products = ids.size ? (await listProducts({ limit: 200 })).filter((p) => ids.has(p.id)) : [];
  return <ProductGrid products={products} emptyText="Você ainda não marcou véus como favoritos." />;
}
