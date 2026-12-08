import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { VeilImage } from "@/components/loja/veil-image";
import { buttonVariants } from "@/components/ui/button";
import { formatBRL } from "@/lib/money";
import { listProductsAdmin } from "@/server/modules/admin/queries";

/** ADM-04 Véus. */
export default async function VeusAdminPage() {
  const rows = await listProductsAdmin();
  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/veus/novo" className={buttonVariants()}>
            Novo véu
          </Link>
        }
      >
        Véus
      </PageTitle>
      {rows.length === 0 ? (
        <p className="text-muted-foreground">Nenhum véu cadastrado.</p>
      ) : (
        <ul className="divide-border border-border divide-y border-y">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/veus/${p.id}`} className="flex items-center gap-4 py-3 text-sm">
                <VeilImage src={p.cover} alt="" className="w-14 shrink-0" sizes="56px" />
                <span className="flex-1">
                  {p.name}
                  <span className="text-muted-foreground block text-xs">
                    {p.category} · {p.variants} variação(ões) · {p.stock ?? 0} em estoque
                  </span>
                </span>
                <span className="hidden sm:block">{p.minPrice ? formatBRL(Number(p.minPrice)) : "—"}</span>
                <span className={p.isPublished ? "text-accent-strong" : "text-muted-foreground"}>
                  {p.isPublished ? "Publicado" : "Rascunho"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
