import { Footer } from "@/components/loja/footer";
import { Header } from "@/components/loja/header";

export default function LojaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="focus:bg-surface sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-3"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
