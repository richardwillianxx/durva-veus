import { PageTitle } from "@/components/admin/ui";
import { listAudit } from "@/server/modules/admin/queries";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: "America/Sao_Paulo",
});

/** Registro das ações sensíveis (RN-08-002). Só leitura. */
export default async function AuditoriaPage() {
  const rows = await listAudit();
  return (
    <>
      <PageTitle>Auditoria</PageTitle>
      <ul className="divide-border border-border divide-y border-y text-sm">
        {rows.map(({ log, actor }) => (
          <li key={log.id} className="grid gap-1 py-2 lg:grid-cols-[180px_160px_1fr]">
            <span className="text-muted-foreground">{date.format(log.createdAt)}</span>
            <span>{actor ?? "Sistema"}</span>
            <span>
              {log.action} · {log.entity}
              {log.after ? (
                <code className="text-muted-foreground ml-2 text-xs break-all">
                  {JSON.stringify(log.after)}
                </code>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
