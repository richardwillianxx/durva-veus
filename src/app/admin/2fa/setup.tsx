"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function TwoFactorSetup() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState<string | null>(null);
  const [uri, setUri] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"password" | "verify" | "done">("password");

  if (step === "password")
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const { data, error } = await authClient.twoFactor.enable({ password });
          if (error || !data || data.method !== "totp") return setError("Senha incorreta.");
          setUri(data.totpURI);
          setSecret(new URL(data.totpURI).searchParams.get("secret"));
          setBackupCodes(data.backupCodes);
          setError(null);
          setStep("verify");
        }}
      >
        <Label>
          Confirme sua senha
          <Input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Label>
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
        <Button type="submit">Continuar</Button>
      </form>
    );

  if (step === "verify")
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await authClient.twoFactor.verifyTotp({ code: code.replace(/\D/g, "") });
          if (error) return setError("Código inválido. Confira a hora do celular e tente de novo.");
          setStep("done");
        }}
      >
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>No app autenticador, escolha “Adicionar conta” → “Inserir chave de configuração”.</li>
          <li>
            Nome: <strong>Durva Véus</strong>. Chave:{" "}
            <code className="bg-surface px-1 break-all select-all">{secret}</code> (baseada em tempo).
          </li>
          <li>Digite abaixo o código de 6 dígitos que aparecer.</li>
        </ol>
        {uri && (
          <a href={uri} className="text-sm underline">
            Abrir direto no app autenticador (no celular)
          </a>
        )}
        <Label>
          Código
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </Label>
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
        <Button type="submit">Ativar</Button>
      </form>
    );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">
        Pronto! Guarde estes <strong>códigos de recuperação</strong> em lugar seguro (papel ou gerenciador de
        senhas). Cada um serve uma vez se você perder o celular.
      </p>
      <ul className="border-border bg-surface grid grid-cols-2 gap-2 border p-3 font-mono text-sm">
        {backupCodes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <Button
        onClick={() => {
          router.push("/admin");
          router.refresh();
        }}
      >
        Já guardei, ir para o painel
      </Button>
    </div>
  );
}
