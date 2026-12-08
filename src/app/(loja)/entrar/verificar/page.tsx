"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { safeReturnTo } from "@/lib/safe-redirect";

function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [code, setCode] = useState("");
  const [useBackup, setUseBackup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError(null);
        const res = useBackup
          ? await authClient.twoFactor.verifyBackupCode({ code: code.trim() })
          : await authClient.twoFactor.verifyTotp({ code: code.replace(/\D/g, "") });
        setPending(false);
        if (res.error) {
          setError("Código inválido. Tente de novo.");
          return;
        }
        router.push(safeReturnTo(params.get("voltar"), "/admin"));
        router.refresh();
      }}
    >
      <Label>
        {useBackup ? "Código de recuperação" : "Código de 6 dígitos do app autenticador"}
        <Input
          inputMode={useBackup ? "text" : "numeric"}
          autoComplete="one-time-code"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </Label>
      <p role="alert" className="text-danger min-h-5 text-sm">
        {error}
      </p>
      <Button type="submit" size="lg" disabled={pending}>
        Confirmar
      </Button>
      <button type="button" className="text-sm underline" onClick={() => setUseBackup((v) => !v)}>
        {useBackup ? "Usar o app autenticador" : "Perdi o celular: usar código de recuperação"}
      </button>
    </form>
  );
}

export default function VerificarPage() {
  return (
    <AuthCard title="Verificação em duas etapas">
      <Suspense>
        <VerifyForm />
      </Suspense>
    </AuthCard>
  );
}
