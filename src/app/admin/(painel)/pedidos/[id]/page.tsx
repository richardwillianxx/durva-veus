import { notFound } from "next/navigation";
import { Card, PageTitle, StatusBadge } from "@/components/admin/ui";
import { formatBRL } from "@/lib/money";
import { loadOrderDetail } from "@/server/modules/admin/order-detail";
import { ORDER_STATUS_LABEL } from "@/server/modules/pedidos/states";
import { OrderActions } from "./order-actions";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

const cpfMask = (cpf: string) => `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`;

/** ADM-03 Detalhe do pedido. O layout do painel já conferiu admin + 2FA. */
export default async function PedidoAdminPage({ params }: PageProps<"/admin/pedidos/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const view = await loadOrderDetail(id);
  if (!view) notFound();
  const { order, items, payment, events, shipment } = view;
  const a = order.shippingAddress;

  return (
    <>
      <PageTitle>
        Pedido #{order.orderNumber}{" "}
        <StatusBadge status={order.status} label={ORDER_STATUS_LABEL[order.status]} />
      </PageTitle>
      {order.needsReview && (
        <Card className="border-danger text-danger mb-4 text-sm">
          Este pedido precisa de revisão: o pagamento chegou sem estoque suficiente, depois do cancelamento,
          ou houve contestação/reembolso fora do painel. Confira e resolva com a cliente.
        </Card>
      )}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          <Card>
            <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Itens</h2>
            <ul className="divide-border divide-y text-sm">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-2">
                  <span>
                    {i.quantity}× {i.productName}
                    <span className="text-muted-foreground block text-xs">{i.variantLabel}</span>
                  </span>
                  <span>{formatBRL(i.lineTotalCents)}</span>
                </li>
              ))}
            </ul>
            <dl className="border-border mt-3 flex flex-col gap-1 border-t pt-3 text-sm">
              <div className="flex justify-between">
                <dt>Entrega ({order.shippingServiceName})</dt>
                <dd>{formatBRL(order.shippingCents)}</dd>
              </div>
              {order.giftWrapCents > 0 && (
                <div className="flex justify-between">
                  <dt>Presente</dt>
                  <dd>{formatBRL(order.giftWrapCents)}</dd>
                </div>
              )}
              <div className="flex justify-between font-medium">
                <dt>Total</dt>
                <dd>{formatBRL(order.totalCents)}</dd>
              </div>
            </dl>
            {order.giftMessage && (
              <p className="border-border mt-3 border-t pt-3 text-sm">
                Mensagem do cartão: “{order.giftMessage}”
              </p>
            )}
          </Card>
          <Card>
            <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Cliente e entrega</h2>
            <p className="text-sm">{order.customerName}</p>
            <p className="text-muted-foreground text-sm">
              {order.customerEmail} · {order.customerPhone} · CPF {cpfMask(order.customerCpf)}
            </p>
            {a ? (
              <p className="mt-3 text-sm">
                {a.recipientName}
                <br />
                {a.street}, {a.number} {a.complement ?? ""} — {a.district}
                <br />
                {a.city}/{a.state} · CEP {a.zipCode.slice(0, 5)}-{a.zipCode.slice(5)}
              </p>
            ) : (
              <p className="mt-3 text-sm">Retirada em mãos — combinar com a cliente.</p>
            )}
            {shipment && (
              <p className="mt-3 text-sm">
                Envio: {shipment.serviceName} · {shipment.status}
                {shipment.trackingCode && (
                  <>
                    {" "}
                    · rastreio <strong>{shipment.trackingCode}</strong>
                  </>
                )}
                {shipment.labelUrl && (
                  <>
                    {" "}
                    ·{" "}
                    <a
                      href={shipment.labelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      imprimir etiqueta
                    </a>
                  </>
                )}
              </p>
            )}
          </Card>
          <Card>
            <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Histórico</h2>
            <ol className="flex flex-col gap-2 text-sm">
              {events.map((e) => (
                <li key={e.id} className="flex justify-between gap-3">
                  <span>
                    {ORDER_STATUS_LABEL[e.toStatus as keyof typeof ORDER_STATUS_LABEL] ?? e.toStatus}
                    {e.note && <span className="text-muted-foreground"> — {e.note}</span>}
                  </span>
                  <span className="text-muted-foreground">{date.format(e.createdAt)}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card>
            <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Pagamento</h2>
            {payment ? (
              <p className="text-sm">
                {payment.method === "pix" ? "Pix" : `Cartão em ${payment.installments}x`} · {payment.status}
                {payment.providerPaymentId && (
                  <span className="text-muted-foreground block text-xs">
                    Mercado Pago {payment.providerPaymentId}
                  </span>
                )}
              </p>
            ) : (
              <p className="text-muted-foreground text-sm">Sem pagamento.</p>
            )}
          </Card>
          <OrderActions
            orderId={order.id}
            status={order.status}
            shippingMethod={order.shippingMethod}
            needsReview={order.needsReview}
            hasLabel={!!shipment?.labelUrl}
          />
        </div>
      </div>
    </>
  );
}
