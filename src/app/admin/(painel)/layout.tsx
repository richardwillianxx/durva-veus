import Link from "next/link";
import { ClipboardList, Home, MessageSquare, Package, ScrollText, Users } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { requireAdminPage } from "@/server/auth/guards";
import { AdminSignOut } from "./sign-out";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Resumo", icon: Home },
  { href: "/admin/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/admin/veus", label: "Véus", icon: Package },
  { href: "/admin/avaliacoes", label: "Avaliações", icon: MessageSquare },
  { href: "/admin/clientes", label: "Clientes", icon: Users, desktopOnly: true },
  { href: "/admin/auditoria", label: "Auditoria", icon: ScrollText, desktopOnly: true },
];

/** Todo o painel exige sessão + papel admin + 2FA, conferidos no servidor (RN-08-001, TO-06). */
export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return (
    <div className="lg:flex">
      <aside className="border-border bg-surface hidden w-60 shrink-0 flex-col gap-8 border-r p-6 lg:flex lg:min-h-dvh">
        <Link href="/admin" aria-label="Resumo">
          <Logo />
        </Link>
        <nav aria-label="Painel" className="flex flex-col gap-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="hover:bg-background flex min-h-11 items-center gap-3 px-2 text-sm"
            >
              <Icon className="size-4" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 text-sm">
          <Link href="/" className="underline">
            Ver a loja
          </Link>
          <AdminSignOut />
        </div>
      </aside>
      <div className="flex-1 pb-20 lg:pb-0">
        <header className="border-border flex h-14 items-center justify-between border-b px-4 lg:hidden">
          <Logo showSymbol={false} />
          <AdminSignOut />
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 lg:px-10 lg:py-10">{children}</main>
      </div>
      <nav
        aria-label="Painel"
        className="border-border bg-surface fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t lg:hidden"
      >
        {nav
          .filter((n) => !n.desktopOnly)
          .map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem]"
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </Link>
          ))}
      </nav>
    </div>
  );
}
