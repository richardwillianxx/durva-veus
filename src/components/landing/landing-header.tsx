import Link from "next/link";

/** Cabeçalho mínimo da landing; `mix-blend-mode: difference` mantém o contraste nas seções claras e escuras. */
export function LandingHeader() {
  return (
    <header className="landing-header fixed inset-x-0 top-0 z-40 text-[#F6F2EA]">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-[4vw]">
        <nav
          aria-label="Principal"
          className="hidden flex-1 gap-8 text-xs tracking-[0.3em] uppercase md:flex"
        >
          <Link href="/veus" className="no-underline hover:underline">
            Véus
          </Link>
          <Link href="/sobre" className="no-underline hover:underline">
            A Durva
          </Link>
          <Link href="/contato" className="no-underline hover:underline">
            Contato
          </Link>
        </nav>
        <Link href="/" aria-label="Durva Véus — início" className="flex flex-col items-center no-underline">
          <svg width="48" height="16" viewBox="0 0 120 44" aria-hidden="true">
            <path d="M10 40 C20 8 100 8 110 40" fill="none" stroke="currentColor" strokeWidth="3" />
            <path d="M30 40 C38 20 82 20 90 40" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="pl-[0.4em] text-xl font-light tracking-[0.4em]">DURVA</span>
        </Link>
        <div className="flex flex-1 justify-end">
          <Link href="/veus" data-cursor="Loja" className="landing-btn landing-btn-line min-h-11 px-5">
            Entrar na loja
          </Link>
        </div>
      </div>
    </header>
  );
}
