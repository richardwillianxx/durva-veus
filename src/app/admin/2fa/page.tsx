import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { getSession } from "@/server/auth/guards";
import { TwoFactorSetup } from "./setup";

export const dynamic = "force-dynamic";

/** Ativação obrigatória do 2FA antes de usar o painel (AT-04, RN-08-001). */
export default async function TwoFactorPage() {
  const session = await getSession();
  if (!session) redirect("/admin/entrar");
  if ((session.user as { role?: string }).role !== "admin") redirect("/");
  if ((session.user as { twoFactorEnabled?: boolean }).twoFactorEnabled) redirect("/admin");
  return (
    <AuthCard title="Ative a verificação em duas etapas">
      <p className="text-muted-foreground text-sm">
        Para proteger os pedidos e os dados das clientes, o painel exige um código do app autenticador (Google
        Authenticator, Microsoft Authenticator ou similar) a cada login.
      </p>
      <TwoFactorSetup />
    </AuthCard>
  );
}
