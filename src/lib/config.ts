/** Regras comerciais configuráveis (valores reais dependem da PD-03). */
function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  const n = raw === undefined || raw === "" ? fallback : Number(raw);
  if (!Number.isSafeInteger(n) || n < 0) throw new Error(`${name} inválido: ${raw}`);
  return n;
}

export const commerce = {
  get giftWrapCents() {
    return intEnv("GIFT_WRAP_CENTS", 800);
  },
  get maxInstallments() {
    return Math.max(1, intEnv("MAX_INSTALLMENTS", 6));
  },
  get pixExpirationMinutes() {
    return Math.max(5, intEnv("PIX_EXPIRATION_MINUTES", 30));
  },
  returnWindowDays: 7,
  policyVersion: "2026-12-08",
};
