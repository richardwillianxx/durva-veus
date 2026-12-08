"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

function ResetForm() {
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!token) return <p className="text-danger text-center">Link inválido ou expirado.</p>;
  if (done)
    return (
      <p className="text-center">
        Senha alterada.{" "}
        <Link href="/entrar" className="underline">
          Entrar
        </Link>
      </p>
    );
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        if (error) return setError("Link inválido ou expirado. Peça um novo.");
        setDone(true);
      }}
    >
      <Label>
        Nova senha (mínimo 10 caracteres)
        <Input
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Label>
      <p role="alert" className="text-danger min-h-5 text-sm">
        {error}
      </p>
      <Button type="submit" size="lg">
        Salvar nova senha
      </Button>
    </form>
  );
}

export default function RedefinirSenhaPage() {
  return (
    <AuthCard title="Nova senha">
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthCard>
  );
}
