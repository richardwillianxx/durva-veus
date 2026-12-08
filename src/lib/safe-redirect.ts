/** Só aceita caminho interno (evita redirecionamento aberto). */
export function safeReturnTo(value: string | null | undefined, fallback = "/conta"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
