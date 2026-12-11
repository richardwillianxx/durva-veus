import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="font-display text-5xl">Página não encontrada</h1>
      <p className="text-muted-foreground">O endereço pode ter mudado ou o véu não está mais disponível.</p>
      <Link href="/veus" className={buttonVariants()}>
        Ver todos os véus
      </Link>
    </div>
  );
}
