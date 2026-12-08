import Link from "next/link";
import { PageTitle, StatusBadge } from "@/components/admin/ui";
import { formatBRL } from "@/lib/money";
import { cn } from "@/lib/utils";
import { ORDER_STATUSES, type OrderStatus } from "@/server/db/schema";
import { listOrders } from "@/server/modules/admin/queries";
import { ORDER_STATUS_LABEL } from "@/server/modules/pedidos/states";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});
const filters = [
  { value: "", label: "Todos" },
  { value: "a-enviar", label: "A enviar" },
  { value: "awaiting_payment", label: "Aguardando" },
  { value: "shipped", label: "Enviados" },
  { value: "return_requested", label: "Devoluções" },
  { value: "revisar", label: "Revisar" },
];

/** ADM-02 Pedidos. */
export default async function PedidosAdminPage({ searchParams }: PageProps<"/admin/pedidos">) {
  const raw = (await searchParams).filtro;
  const filtro =
    typeof raw === "string" && (["a-enviar", "revisar", ...ORDER_STATUSES] as string[]).includes(raw)
      ? (raw as OrderStatus | "a-enviar" | "revisar")
      : undefined;
  const rows = await listOrders(filtro);
  return (
    <>
      <PageTitle>Pedidos</PageTitle>
      <nav aria-label="Filtros" className="mb-4 flex gap-2 overflow-x-auto">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/pedidos?filtro=${f.value}` : "/admin/pedidos"}
            className={cn(
              "flex min-h-11 items-center border px-4 text-sm whitespace-nowrap",
              (filtro ?? "") === f.value
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-surface",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="text-muted-foreground">Nenhum pedido aqui.</p>
      ) : (
        <ul className="divide-border border-border divide-y border-y">
          {rows.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/pedidos/${o.id}`}
                className="grid grid-cols-2 items-center gap-2 py-3 text-sm lg:grid-cols-[100px_1fr_160px_180px_120px]"
              >
                <span className="font-medium">#{o.orderNumber}</span>
                <span className="text-right lg:text-left">{o.customerName.split(" ")[0]}</span>
                <span className="text-muted-foreground">{date.format(o.createdAt)}</span>
                <span className="text-right lg:text-left">
                  <StatusBadge status={o.status} label={ORDER_STATUS_LABEL[o.status]} />
                  {o.needsReview && <span className="text-danger ml-1 text-xs">revisar</span>}
                </span>
                <span className="col-span-2 lg:col-span-1 lg:text-right">
                  {formatBRL(o.totalCents)} · {o.shippingMethod === "pickup" ? "Retirada" : "Envio"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
