import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-light">Página não encontrada</h1>
      <Link href="/" className="underline">
        Ir para a loja
      </Link>
    </main>
  );
}
