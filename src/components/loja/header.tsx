import Link from "next/link";
import { Heart, Search, User } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { MobileMenu } from "./mobile-menu";
import { CartButton } from "./cart-button";

export const collections = [
  { href: "/veus", label: "Véus" },
  { href: "/colecoes/missa", label: "Missa" },
  { href: "/colecoes/noivas", label: "Noivas" },
  { href: "/colecoes/primeira-comunhao", label: "Primeira comunhão" },
  { href: "/colecoes/infantil", label: "Infantil" },
  { href: "/sobre", label: "Sobre" },
];

export function Header() {
  return (
    <>
      <div className="bg-foreground text-background flex h-9 items-center justify-center px-4 text-center text-[0.7rem] tracking-[0.15em] uppercase">
        <span className="sm:hidden">Entregamos em todo o Brasil · Retirada grátis</span>
        <span className="hidden sm:inline">
          Entregamos em todo o Brasil · Retirada em mãos grátis · Parcele no cartão
        </span>
      </div>
      {/* Vidro fosco: o conteúdo passa por baixo do cabeçalho ao rolar. */}
      <header className="border-border/70 bg-background/80 sticky top-0 z-30 border-b backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-3 lg:h-[76px] lg:px-10">
          <div className="flex w-1/3 items-center">
            <MobileMenu />
            <nav aria-label="Principal" className="hidden gap-7 text-[0.85rem] tracking-wide lg:flex">
              {collections.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  className="after:bg-foreground relative py-1 whitespace-nowrap after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100"
                >
                  {c.label}
                </Link>
              ))}
            </nav>
          </div>
          <Link href="/" aria-label="Durva Véus — página inicial">
            <Logo />
          </Link>
          <div className="flex w-1/3 items-center justify-end gap-0.5">
            <form action="/busca" role="search" className="mr-2 hidden xl:block">
              <label className="bg-muted focus-within:border-foreground flex h-11 w-56 items-center gap-2 rounded-full border border-transparent px-4 transition-colors">
                <Search className="text-muted-foreground size-4" aria-hidden />
                <span className="sr-only">Buscar véus</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Buscar véus"
                  className="w-full bg-transparent text-sm placeholder:text-[#6b6b6b] focus-visible:outline-none"
                />
              </label>
            </form>
            <Link
              href="/busca"
              aria-label="Buscar"
              className="hover:bg-muted flex size-11 items-center justify-center rounded-full xl:hidden"
            >
              <Search className="size-5" strokeWidth={1.4} aria-hidden />
            </Link>
            <Link
              href="/conta"
              aria-label="Minha conta"
              className="hover:bg-muted hidden size-11 items-center justify-center rounded-full sm:flex"
            >
              <User className="size-5" strokeWidth={1.4} aria-hidden />
            </Link>
            <Link
              href="/conta/favoritos"
              aria-label="Favoritos"
              className="hover:bg-muted hidden size-11 items-center justify-center rounded-full sm:flex"
            >
              <Heart className="size-5" strokeWidth={1.4} aria-hidden />
            </Link>
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}
