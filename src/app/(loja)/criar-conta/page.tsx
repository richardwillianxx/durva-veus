"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

/** Cadastro (LOJ-07): só nome, e-mail e senha (RN-06-004). */
export default function CriarContaPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (sent) {
    return (
      <AuthCard title="Confirme seu e-mail">
        <p className="text-muted-foreground text-center">
          Se o e-mail puder ser cadastrado, você vai receber um link para ativar a conta. Confira também a
          caixa de spam.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Criar conta">
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (form.password.length < 10) return setError("A senha precisa ter pelo menos 10 caracteres.");
          setPending(true);
          setError(null);
          const { error } = await authClient.signUp.email({ ...form, callbackURL: "/conta" });
          setPending(false);
          // Resposta igual para e-mail novo ou existente (SEG-24).
          if (error && error.status !== 422 && error.status !== 400)
            return setError("Não foi possível criar a conta agora. Tente de novo.");
          if (error?.status === 400) return setError("Confira os dados informados.");
          setSent(true);
        }}
      >
        <Label>
          Nome
          <Input
            autoComplete="name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Label>
        <Label>
          E-mail
          <Input
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Label>
        <Label>
          Senha (mínimo 10 caracteres)
          <Input
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </Label>
        <p className="text-muted-foreground text-xs">
          Ao criar a conta, você concorda com os{" "}
          <Link href="/politicas/termos" className="underline">
            Termos
          </Link>{" "}
          e a{" "}
          <Link href="/politicas/privacidade" className="underline">
            Política de privacidade
          </Link>
          .
        </p>
        <p role="alert" className="text-danger min-h-5 text-sm">
          {error}
        </p>
        <Button type="submit" size="lg" disabled={pending}>
          Criar conta
        </Button>
        <p className="text-center text-sm">
          Já tem conta?{" "}
          <Link href="/entrar" className="underline">
            Entrar
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
