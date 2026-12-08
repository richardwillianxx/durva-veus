/**
 * Regras de acesso puras (sem framework), testáveis isoladamente.
 * Default deny (CLAUDE.md §4.2 item 14).
 */

export type SessionUser = {
  id: string;
  role?: string | null;
  twoFactorEnabled?: boolean | null;
  isAnonymized?: boolean | null;
};

export type AccessDecision =
  | { ok: true; userId: string }
  | { ok: false; reason: "unauthenticated" | "forbidden" | "two_factor_required" };

/**
 * Admin precisa de sessão, papel `admin` e 2FA ativo (RN-08-001).
 * Com o plugin twoFactor, quem tem 2FA ativo só recebe sessão depois de verificar o código;
 * logo, sessão + 2FA ativo = 2FA verificado nesta sessão.
 */
export function decideAdmin(user: SessionUser | null | undefined): AccessDecision {
  if (!user) return { ok: false, reason: "unauthenticated" };
  if (user.role !== "admin") return { ok: false, reason: "forbidden" };
  if (!user.twoFactorEnabled) return { ok: false, reason: "two_factor_required" };
  return { ok: true, userId: user.id };
}

export function decideCustomer(user: SessionUser | null | undefined): AccessDecision {
  if (!user || user.isAnonymized) return { ok: false, reason: "unauthenticated" };
  return { ok: true, userId: user.id };
}

/** Dono do recurso (RN-06-001, TO-07). */
export function isOwner(resourceUserId: string | null | undefined, userId: string): boolean {
  return !!resourceUserId && resourceUserId === userId;
}
