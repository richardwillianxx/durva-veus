"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/veus", label: "Todos os véus" },
  { href: "/colecoes/missa", label: "Missa" },
  { href: "/colecoes/noivas", label: "Noivas" },
  { href: "/colecoes/primeira-comunhao", label: "Primeira comunhão" },
  { href: "/colecoes/infantil", label: "Infantil" },
  { href: "/como-usar", label: "Como usar e cuidar" },
  { href: "/sobre", label: "Sobre a Durva" },
  { href: "/conta", label: "Minha conta" },
  { href: "/contato", label: "Contato" },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        aria-controls="menu-celular"
        onClick={() => setOpen((v) => !v)}
        className="hover:bg-muted flex size-11 items-center justify-center rounded-full"
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>
      {open && (
        <nav
          id="menu-celular"
          aria-label="Menu"
          className="border-border bg-background/95 absolute inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto border-b backdrop-blur-xl"
        >
          <ul className="flex flex-col px-6 py-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="font-display flex min-h-14 items-center text-[2rem] leading-tight"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
