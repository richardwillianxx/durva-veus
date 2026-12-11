import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { site, whatsappLink } from "@/lib/site";
import { CookiePreferencesLink } from "./cookie-banner";

export function Footer() {
  const wa = whatsappLink();
  return (
    <footer className="border-border mt-auto border-t">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div className="flex flex-col items-start gap-3">
          <Logo showSymbol={false} />
          <p className="text-muted-foreground text-[0.8rem] leading-relaxed">
            {site.legalName} · {site.document}
            <br />
            {site.address}
            <br />
            <a href={`mailto:${site.email}`} className="underline">
              {site.email}
            </a>
          </p>
        </div>
        <nav aria-label="Loja" className="flex flex-col gap-3 text-sm">
          <span className="font-medium">Loja</span>
          <Link href="/veus">Todos os véus</Link>
          <Link href="/como-usar">Como usar e cuidar</Link>
          <Link href="/como-usar#medidas">Guia de medidas</Link>
        </nav>
        <nav aria-label="Ajuda" className="flex flex-col gap-3 text-sm">
          <span className="font-medium">Ajuda</span>
          <Link href="/politicas/trocas-e-devolucoes">Trocas e devoluções</Link>
          <Link href="/politicas/privacidade">Privacidade</Link>
          <Link href="/politicas/cookies">Cookies</Link>
          <CookiePreferencesLink />
          <Link href="/politicas/termos">Termos de uso</Link>
          <Link href="/contato">Contato e dúvidas</Link>
        </nav>
        <div className="flex flex-col gap-3 text-sm">
          <span className="font-medium">Siga</span>
          {site.instagram && <a href={site.instagram}>Instagram</a>}
          {wa && <a href={wa}>WhatsApp</a>}
          <a href={`mailto:${site.privacyEmail}`}>Privacidade e seus dados</a>
        </div>
      </div>
    </footer>
  );
}
