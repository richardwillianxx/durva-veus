import { Footer } from "@/components/loja/footer";
import { Header } from "@/components/loja/header";
import { Analytics } from "@/components/loja/analytics";
import { CookieBanner } from "@/components/loja/cookie-banner";
import { WhatsAppButton } from "@/components/loja/whatsapp-button";
import { CartDrawer } from "@/components/loja/cart-drawer";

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
      <CartDrawer />
      <WhatsAppButton />
      <CookieBanner />
      <Analytics ga4Id={process.env.NEXT_PUBLIC_GA4_ID} pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
    </div>
  );
}
