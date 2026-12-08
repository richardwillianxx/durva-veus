"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AdminSignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="min-h-11 text-left text-sm underline"
      onClick={async () => {
        await authClient.signOut();
        router.push("/admin/entrar");
      }}
    >
      Sair
    </button>
  );
}
