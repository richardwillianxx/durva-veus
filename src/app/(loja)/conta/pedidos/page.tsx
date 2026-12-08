import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/server/db";
import { orders, users } from "@/server/db/schema";
import { formatBRL } from "@/lib/money";
import { requireCustomerPage } from "@/server/auth/guards";
import { ORDER_STATUS_LABEL } from "@/server/modules/pedidos/states";

export const metadata: Metadata = { title: "Meus pedidos", robots: { index: false } };
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });

/** LOJ-08: só pedidos da própria cliente (RN-06-001). */
export default async function MeusPedidosPage() {
  const { userId } = await requireCustomerPage("/conta/pedidos");
  const [user] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId));
  const rows = await db
    .select()
    .from(orders)
    .where(or(eq(orders.userId, userId), eq(orders.customerEmail, user!.email)))
    .orderBy(desc(orders.createdAt))
    .limit(100);
  if (rows.length === 0) return <p className="text-muted-foreground">Você ainda não fez pedidos.</p>;
  return (
    <ul className="divide-border border-border divide-y border-y">
      {rows.map((o) => (
        <li key={o.id}>
          <Link href={`/pedido/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-4">
            <span>
              Pedido {o.orderNumber}
              <span className="text-muted-foreground block text-xs">{date.format(o.createdAt)}</span>
            </span>
            <span className="text-sm">{ORDER_STATUS_LABEL[o.status]}</span>
            <span className="text-sm">{formatBRL(o.totalCents)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
