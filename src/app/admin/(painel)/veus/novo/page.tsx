import { PageTitle } from "@/components/admin/ui";
import { listCategories } from "@/server/modules/catalogo/queries";
import { ProductForm } from "../product-form";

export default async function NovoVeuPage() {
  return (
    <>
      <PageTitle>Novo véu</PageTitle>
      <ProductForm categories={await listCategories()} />
      <p className="text-muted-foreground mt-4 text-sm">
        Depois de salvar, você adiciona fotos, cores, tamanhos, preços e estoque.
      </p>
    </>
  );
}
