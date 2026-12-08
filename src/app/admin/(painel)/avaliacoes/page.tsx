import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { Stars } from "@/components/loja/stars";
import { cn } from "@/lib/utils";
import { listReviewsAdmin } from "@/server/modules/admin/queries";
import { ReviewActions } from "./review-actions";

const tabs = [
  { value: "pending", label: "Pendentes" },
  { value: "approved", label: "Aprovadas" },
  { value: "rejected", label: "Recusadas" },
] as const;

/** ADM-05 Avaliações (RN-07-002). */
export default async function AvaliacoesAdminPage({ searchParams }: PageProps<"/admin/avaliacoes">) {
  const raw = (await searchParams).aba;
  const status = tabs.find((t) => t.value === raw)?.value ?? "pending";
  const rows = await listReviewsAdmin(status);
  return (
    <>
      <PageTitle>Avaliações</PageTitle>
      <nav className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={`/admin/avaliacoes?aba=${t.value}`}
            className={cn(
              "flex min-h-11 items-center border px-4 text-sm",
              status === t.value
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-surface",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="text-muted-foreground">Nada por aqui.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map(({ review: r, productName }) => (
            <li key={r.id} className="border-border bg-surface flex flex-col gap-2 border p-4 sm:flex-row">
              {r.photoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.photoUrl} alt="Foto enviada pela cliente" className="h-28 w-24 object-cover" />
              )}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Stars value={r.rating} /> <span className="font-medium">{productName}</span>
                  <span className="text-muted-foreground">· {r.displayName}</span>
                </div>
                <p className="mt-2 text-sm whitespace-pre-line">{r.text}</p>
              </div>
              <ReviewActions id={r.id} status={r.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
