import Link from "next/link";
import { requireCustomerPage } from "@/server/auth/guards";
import { SignOutButton } from "./sign-out";

export const dynamic = "force-dynamic";

const tabs = [
  { href: "/conta/pedidos", label: "Meus pedidos" },
  { href: "/conta/favoritos", label: "Favoritos" },
  { href: "/conta/dados", label: "Meus dados" },
];

export default async function ContaLayout({ children }: { children: React.ReactNode }) {
  await requireCustomerPage("/conta");
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-12 lg:py-12">
      <div className="border-border flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <h1 className="font-display text-5xl">Minha conta</h1>
        <SignOutButton />
      </div>
      <nav aria-label="Conta" className="mt-4 flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="border-border bg-surface flex min-h-11 items-center rounded-full border px-4 text-sm whitespace-nowrap"
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8">{children}</div>
    </div>
  );
}
