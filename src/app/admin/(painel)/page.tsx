import Link from "next/link";
import { Card, PageTitle, Stat } from "@/components/admin/ui";
import { formatBRL } from "@/lib/money";
import { dashboard } from "@/server/modules/admin/queries";

/** ADM-01 Resumo. */
export default async function ResumoPage() {
  const d = await dashboard();
  return (
    <>
      <PageTitle>Resumo</PageTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="A enviar / retirar" value={d.toShip} href="/admin/pedidos?filtro=a-enviar" />
        <Stat label="Aguardando pagamento" value={d.awaiting} href="/admin/pedidos?filtro=awaiting_payment" />
        <Stat label="Vendas hoje" value={`${formatBRL(d.today.total)} (${d.today.count})`} />
        <Stat label="Vendas no mês" value={`${formatBRL(d.month.total)} (${d.month.count})`} />
      </div>
      <div className="mt-6 grid gap-3 lg:grid-cols-3">
        {d.needsReview > 0 && (
          <Card className="border-danger">
            <p className="text-danger text-sm">
              {d.needsReview} pedido(s) precisam de revisão (estoque ou pagamento).
            </p>
            <Link href="/admin/pedidos?filtro=revisar" className="text-sm underline">
              Ver pedidos
            </Link>
          </Card>
        )}
        <Card>
          <p className="text-sm">{d.pendingReviews} avaliação(ões) aguardando aprovação.</p>
          <Link href="/admin/avaliacoes" className="text-sm underline">
            Moderar
          </Link>
        </Card>
        <Card>
          <p className="text-sm">{d.openRequests} pedido(s) de dados pessoais em aberto (LGPD).</p>
          <Link href="/admin/clientes" className="text-sm underline">
            Atender
          </Link>
        </Card>
      </div>
      <section className="mt-8">
        <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Estoque baixo</h2>
        {d.lowStock.length === 0 ? (
          <p className="text-muted-foreground text-sm">Nenhuma variação com 1 unidade ou menos.</p>
        ) : (
          <ul className="divide-border border-border divide-y border-y text-sm">
            {d.lowStock.map((v) => (
              <li key={v.id}>
                <Link href={`/admin/veus/${v.productId}`} className="flex justify-between py-3">
                  <span>
                    {v.name} · {v.color} · {v.size}
                  </span>
                  <span className={v.stock === 0 ? "text-danger" : ""}>
                    {v.stock === 0 ? "Esgotado" : `${v.stock} un.`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
