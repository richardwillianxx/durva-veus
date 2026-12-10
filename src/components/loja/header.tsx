import Link from "next/link";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { MobileMenu } from "./mobile-menu";
import { CartCount } from "./cart-count";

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
      <div className="bg-foreground text-background flex h-9 items-center justify-center px-4 text-center text-xs tracking-wide">
        <span className="sm:hidden">Entregamos em todo o Brasil · Retirada grátis</span>
        <span className="hidden sm:inline">
          Retirada em mãos grátis · Parcele no cartão · Entregamos em todo o Brasil
        </span>
      </div>
      <header className="border-border border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 lg:h-20 lg:px-12">
          <div className="flex w-1/3 items-center">
            <MobileMenu />
            <nav aria-label="Principal" className="hidden gap-7 text-sm tracking-wide lg:flex">
              {collections.map((c) => (
                <Link key={c.href} href={c.href} className="hover:text-accent-strong">
                  {c.label}
                </Link>
              ))}
            </nav>
          </div>
          <Link href="/" aria-label="Durva Véus — página inicial">
            <Logo />
          </Link>
          <div className="flex w-1/3 items-center justify-end">
            <form action="/busca" role="search" className="mr-1 hidden lg:block">
              <label className="border-border bg-surface flex h-10 w-56 items-center gap-2 border px-3">
                <Search className="text-muted-foreground size-4" aria-hidden />
                <span className="sr-only">Buscar véus</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Buscar véus"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </label>
            </form>
            <Link
              href="/busca"
              aria-label="Buscar"
              className="flex size-11 items-center justify-center lg:hidden"
            >
              <Search className="size-5" aria-hidden />
            </Link>
            <Link
              href="/conta"
              aria-label="Minha conta"
              className="hidden size-11 items-center justify-center sm:flex"
            >
              <User className="size-5" aria-hidden />
            </Link>
            <Link
              href="/conta/favoritos"
              aria-label="Favoritos"
              className="hidden size-11 items-center justify-center sm:flex"
            >
              <Heart className="size-5" aria-hidden />
            </Link>
            <Link href="/carrinho" className="relative flex size-11 items-center justify-center">
              <ShoppingBag className="size-5" aria-hidden />
              <CartCount />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
