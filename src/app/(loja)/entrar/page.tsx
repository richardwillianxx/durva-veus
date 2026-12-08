import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default async function EntrarPage({ searchParams }: PageProps<"/entrar">) {
  const voltar = (await searchParams).voltar;
  return (
    <AuthCard title="Entrar">
      <LoginForm returnTo={typeof voltar === "string" ? voltar : undefined} />
      <p className="text-muted-foreground text-center text-xs">
        Não precisa de conta para comprar: o checkout funciona sem cadastro.
      </p>
    </AuthCard>
  );
}
