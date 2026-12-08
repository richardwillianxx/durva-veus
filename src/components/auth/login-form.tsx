"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { safeReturnTo } from "@/lib/safe-redirect";

export function LoginForm({ returnTo, showSignup = true }: { returnTo?: string; showSignup?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const target = safeReturnTo(returnTo);

  if (magicSent) {
    return (
      <p className="text-muted-foreground text-center">
        Se houver uma conta com esse e-mail, enviamos um link para entrar. Ele vale 15 minutos.
      </p>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError(null);
        const { data, error } = await authClient.signIn.email({ email, password });
        setPending(false);
        if (error) {
          // Mensagem genérica: não revela se o e-mail existe (SEG-24).
          setError(
            error.status === 403
              ? "Confirme seu e-mail pelo link que enviamos antes de entrar."
              : "E-mail ou senha incorretos.",
          );
          return;
        }
        if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
          router.push(`/entrar/verificar?voltar=${encodeURIComponent(target)}`);
          return;
        }
        router.push(target);
        router.refresh();
      }}
    >
      <Label>
        E-mail
        <Input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Label>
      <Label>
        Senha
        <Input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Label>
      <p role="alert" className="text-danger min-h-5 text-sm">
        {error}
      </p>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
      {showSignup && (
        <button
          type="button"
          className="text-sm underline"
          disabled={pending}
          onClick={async () => {
            if (!email) return setError("Digite seu e-mail para receber o link.");
            setPending(true);
            await authClient.signIn.magicLink({ email, callbackURL: target });
            setPending(false);
            setMagicSent(true); // mesma resposta exista ou não a conta (SEG-24)
          }}
        >
          Entrar sem senha: receber link por e-mail
        </button>
      )}
      <div className="flex justify-between text-sm">
        <Link href="/recuperar-senha" className="underline">
          Esqueci minha senha
        </Link>
        {showSignup && (
          <Link href="/criar-conta" className="underline">
            Criar conta
          </Link>
        )}
      </div>
    </form>
  );
}
