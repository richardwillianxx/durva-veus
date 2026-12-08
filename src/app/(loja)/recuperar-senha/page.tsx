"use client";

import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <AuthCard title="Recuperar senha">
      {sent ? (
        <p className="text-muted-foreground text-center">
          Se houver uma conta com esse e-mail, enviamos um link para criar uma nova senha.
        </p>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            await authClient.requestPasswordReset({ email, redirectTo: "/redefinir-senha" });
            setSent(true); // sempre a mesma resposta (SEG-24)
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
          <Button type="submit" size="lg">
            Enviar link
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
