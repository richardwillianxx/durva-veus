import localFont from "next/font/local";
import { Analytics } from "@/components/loja/analytics";
import { CookieBanner } from "@/components/loja/cookie-banner";
import { Footer } from "@/components/loja/footer";
import { WhatsAppButton } from "@/components/loja/whatsapp-button";
import { CustomCursor } from "@/components/landing/cursor";
import { LandingHeader } from "@/components/landing/landing-header";
import "./landing.css";

// Cormorant Garamond hospedada no projeto (OFL), como a Jost: nada de Google Fonts (LGPD).
const cormorant = localFont({
  src: [
    { path: "../../fonts/cormorant-garamond-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-300-italic.woff2", weight: "300", style: "italic" },
    { path: "../../fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

/** Layout da landing (LOJ-01): cabeçalho mínimo, sem o código da loja. Rodapé com a identificação da vendedora (RN-09-001). */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${cormorant.variable} landing flex min-h-dvh flex-col bg-[#171512]`}>
      <a
        href="#conteudo"
        className="focus:bg-surface sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-3"
      >
        Pular para o conteúdo
      </a>
      <LandingHeader />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer />
      <CustomCursor />
      <WhatsAppButton />
      <CookieBanner />
      <Analytics ga4Id={process.env.NEXT_PUBLIC_GA4_ID} pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
    </div>
  );
}
