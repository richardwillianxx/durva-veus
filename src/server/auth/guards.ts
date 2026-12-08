import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./index";
import { decideAdmin, decideCustomer, type SessionUser } from "./policy";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export class AccessDeniedError extends Error {
  constructor(public readonly reason: string) {
    super("Acesso negado.");
  }
}

/** Para páginas do /admin: redireciona quando negado. */
export async function requireAdminPage(): Promise<{ userId: string }> {
  const session = await getSession();
  const decision = decideAdmin(session?.user as SessionUser | undefined);
  if (decision.ok) return { userId: decision.userId };
  if (decision.reason === "two_factor_required") redirect("/admin/2fa");
  if (decision.reason === "unauthenticated") redirect("/entrar?voltar=/admin");
  redirect("/");
}

/** Para Server Actions administrativas: lança erro quando negado (nunca confia no middleware). */
export async function requireAdmin(): Promise<{ userId: string }> {
  const session = await getSession();
  const decision = decideAdmin(session?.user as SessionUser | undefined);
  if (!decision.ok) throw new AccessDeniedError(decision.reason);
  return { userId: decision.userId };
}

export async function requireCustomerPage(returnTo: string): Promise<{ userId: string }> {
  const session = await getSession();
  const decision = decideCustomer(session?.user as SessionUser | undefined);
  if (!decision.ok) redirect(`/entrar?voltar=${encodeURIComponent(returnTo)}`);
  return { userId: decision.userId };
}

export async function requireCustomer(): Promise<{ userId: string }> {
  const session = await getSession();
  const decision = decideCustomer(session?.user as SessionUser | undefined);
  if (!decision.ok) throw new AccessDeniedError(decision.reason);
  return { userId: decision.userId };
}
