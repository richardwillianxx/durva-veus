import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/brand/logo";

/** ADM-07: login da dona; o código do app autenticador é pedido em seguida. */
export default function AdminEntrarPage() {
  return (
    <div className="pt-10">
      <div className="flex justify-center">
        <Logo />
      </div>
      <AuthCard title="Painel da loja">
        <LoginForm returnTo="/admin" showSignup={false} />
      </AuthCard>
    </div>
  );
}
