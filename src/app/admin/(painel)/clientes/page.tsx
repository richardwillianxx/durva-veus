import { Card, PageTitle } from "@/components/admin/ui";
import { listCustomers, listDataRequests } from "@/server/modules/admin/queries";
import { CloseRequest } from "./close-request";

const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });
const typeLabel = { export: "Cópia dos dados", delete: "Exclusão", correct: "Correção" } as const;

/** ADM-06 Clientes e pedidos LGPD. Exportação e exclusão feitas pela própria cliente aparecem como concluídas. */
export default async function ClientesAdminPage() {
  const [customers, requests] = await Promise.all([listCustomers(), listDataRequests()]);
  return (
    <>
      <PageTitle>Clientes</PageTitle>
      <Card className="mb-8">
        <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Pedidos de dados pessoais (LGPD)</h2>
        {requests.length === 0 ? (
          <p className="text-muted-foreground text-sm">Nenhum pedido.</p>
        ) : (
          <ul className="divide-border divide-y text-sm">
            {requests.map(({ request: r, name }) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  {typeLabel[r.type]} · {name ?? "—"} · {date.format(r.createdAt)}
                </span>
                {r.status === "open" ? (
                  <CloseRequest id={r.id} />
                ) : (
                  <span className="text-muted-foreground">
                    {r.status === "done" ? "Concluído" : "Recusado"}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <h2 className="mb-3 text-xs tracking-[0.2em] uppercase">Contas ({customers.length})</h2>
      <ul className="divide-border border-border divide-y border-y text-sm">
        {customers.map((c) => (
          <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
            <span>
              {c.name} <span className="text-muted-foreground">· {c.email}</span>
            </span>
            <span className="text-muted-foreground">
              {c.orders} pedido(s) · desde {date.format(c.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
