import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatBRL } from "@/lib/money";
import { getSession } from "@/server/auth/guards";
import { getOrderForViewer, orderCookieName } from "@/server/modules/pedidos/access";
import { ORDER_STATUS_LABEL } from "@/server/modules/pedidos/states";
import { canRequestReturn, returnDeadline } from "@/server/modules/pedidos/returns";
import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { reviews } from "@/server/db/schema";
import { CopyButton, ReturnRequest, ReviewForm, StatusPoller } from "./client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Seu pedido", robots: { index: false, follow: false } };

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

/** Pedido confirmado e acompanhamento (LOJ-06). Acesso: dona logada ou token do link (TO-07, TO-08). */
export default async function PedidoPage({ params, searchParams }: PageProps<"/pedido/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const tokenFromLink = typeof sp.t === "string" ? sp.t : null;
  const tokenFromCookie = (await cookies()).get(orderCookieName(id))?.value ?? null;
  const session = await getSession();
  const view = await getOrderForViewer(id, {
    userId: session?.user.id ?? null,
    token: tokenFromLink ?? tokenFromCookie,
  });
  if (!view) notFound();
  const { order, items, payment, shipment } = view;
  const reviewed =
    order.status === "delivered"
      ? new Set(
          (
            await db
              .select({ productId: reviews.productId })
              .from(reviews)
              .where(and(eq(reviews.orderId, order.id)))
          ).map((r) => r.productId),
        )
      : new Set<string>();
  const toReview =
    order.status === "delivered"
      ? [...new Map(items.map((i) => [i.productId, i])).values()].filter((i) => !reviewed.has(i.productId))
      : [];
  const waitingPix =
    order.status === "awaiting_payment" &&
    payment?.method === "pix" &&
    payment.pixQrCode &&
    payment.status === "pending";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 lg:py-14">
      <StatusPoller active={order.status === "awaiting_payment"} />
      <p className="text-muted-foreground text-xs tracking-[0.2em] uppercase">Pedido {order.orderNumber}</p>
      <h1 className="font-display mt-2 text-4xl lg:text-5xl">
        {order.status === "awaiting_payment"
          ? "Falta só o pagamento"
          : order.status === "canceled"
            ? "Pedido cancelado"
            : "Obrigada pela sua compra!"}
      </h1>
      <p className="text-muted-foreground mt-2" role="status">
        Situação: <strong className="text-foreground font-medium">{ORDER_STATUS_LABEL[order.status]}</strong>
      </p>

      {waitingPix && (
        <section className="border-border bg-surface mt-8 flex flex-col items-center gap-4 rounded-3xl border p-6 text-center">
          <h2 className="text-lg font-light">Pague com Pix</h2>
          {payment.pixQrCodeBase64 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`data:image/png;base64,${payment.pixQrCodeBase64}`}
              alt="QR code do Pix"
              width={220}
              height={220}
            />
          )}
          <p className="text-muted-foreground text-sm">
            Abra o app do seu banco, escolha Pix e leia o QR code, ou copie o código abaixo.
          </p>
          <code className="text-muted-foreground w-full max-w-md overflow-hidden text-xs break-all">
            {payment.pixQrCode}
          </code>
          <CopyButton text={payment.pixQrCode!} />
          {payment.pixExpiresAt && (
            <p className="text-sm">
              Válido até {dateTime.format(payment.pixExpiresAt)}. A confirmação aparece aqui automaticamente.
            </p>
          )}
        </section>
      )}

      {order.status === "awaiting_payment" && payment?.method === "card" && (
        <p className="border-border bg-surface mt-6 rounded-2xl border p-4 text-sm">
          Estamos aguardando a confirmação do cartão pelo Mercado Pago. Esta página atualiza sozinha.
        </p>
      )}

      {order.status === "awaiting_payment" && payment && !payment.providerPaymentId && (
        <p className="border-danger text-danger mt-6 rounded-2xl border p-4 text-sm">
          Não conseguimos iniciar o pagamento.{" "}
          <Link href="/checkout" className="underline">
            Volte ao checkout
          </Link>{" "}
          e tente de novo.
        </p>
      )}

      {order.shippingMethod === "pickup" && order.status !== "canceled" && (
        <p className="mt-6 text-sm">
          Retirada em mãos: depois da confirmação do pagamento, entraremos em contato para combinar o local e
          o horário.
        </p>
      )}
      {shipment?.trackingCode && (
        <p className="mt-6 text-sm">
          Código de rastreio: <strong>{shipment.trackingCode}</strong>
        </p>
      )}

      {order.status === "return_requested" && (
        <p className="border-border bg-surface mt-6 rounded-2xl border p-4 text-sm">
          Recebemos sua desistência. Vamos combinar a devolução por e-mail; o reembolso é feito assim que o
          véu chegar.
        </p>
      )}
      {canRequestReturn(order) && order.deliveredAt && (
        <ReturnRequest
          orderId={order.id}
          token={tokenFromLink}
          deadline={dateTime.format(returnDeadline(order.deliveredAt))}
        />
      )}

      <section className="mt-10">
        <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Itens</h2>
        <ul className="divide-border border-border divide-y border-y text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3">
              <span>
                {i.quantity}× {i.productName}
                <span className="text-muted-foreground block text-xs">{i.variantLabel}</span>
              </span>
              <span>{formatBRL(i.lineTotalCents)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 flex flex-col gap-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Entrega ({order.shippingServiceName})</dt>
            <dd>{order.shippingCents ? formatBRL(order.shippingCents) : "Grátis"}</dd>
          </div>
          {order.giftWrapCents > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Embalagem de presente</dt>
              <dd>{formatBRL(order.giftWrapCents)}</dd>
            </div>
          )}
          <div className="border-border mt-2 flex justify-between border-t pt-2 text-base">
            <dt>Total</dt>
            <dd>{formatBRL(order.totalCents)}</dd>
          </div>
        </dl>
      </section>

      {toReview.length > 0 && (
        <section className="mt-10 flex flex-col gap-3">
          <h2 className="text-xs tracking-[0.2em] uppercase">Conte o que achou</h2>
          {toReview.map((i) => (
            <ReviewForm
              key={i.productId}
              orderId={order.id}
              productId={i.productId}
              productName={i.productName}
              token={tokenFromLink}
            />
          ))}
        </section>
      )}

      <p className="text-muted-foreground mt-10 text-sm">
        Enviamos os detalhes para o seu e-mail. Dúvidas?{" "}
        <Link href="/contato" className="underline">
          Fale com a gente
        </Link>
        .
      </p>
    </div>
  );
}
