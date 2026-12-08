import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageTitle } from "@/components/admin/ui";
import { listCategories } from "@/server/modules/catalogo/queries";
import { getProductAdmin } from "@/server/modules/admin/queries";
import { ImagesEditor } from "../images-editor";
import { ProductForm } from "../product-form";
import { VariantsEditor } from "../variants-editor";

export default async function EditarVeuPage({ params }: PageProps<"/admin/veus/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [p, categories] = await Promise.all([getProductAdmin(id), listCategories()]);
  if (!p) notFound();
  return (
    <>
      <PageTitle
        action={
          p.isPublished ? (
            <Link href={`/veus/${p.slug}`} className="text-sm underline">
              Ver na loja
            </Link>
          ) : undefined
        }
      >
        {p.name}
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Dados do véu</h2>
          <ProductForm categories={categories} product={p} />
        </Card>
        <Card>
          <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Fotos</h2>
          <ImagesEditor
            productId={p.id}
            productName={p.name}
            images={p.images.map((i) => ({ id: i.id, url: i.url, altText: i.altText }))}
          />
        </Card>
      </div>
      <Card className="mt-6">
        <h2 className="mb-4 text-xs tracking-[0.2em] uppercase">Cores, tamanhos, preço e estoque</h2>
        <VariantsEditor productId={p.id} variants={p.variants} />
      </Card>
    </>
  );
}
