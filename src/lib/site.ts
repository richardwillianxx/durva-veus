/**
 * Dados públicos da loja exibidos no rodapé (Decreto 7.962/2013, RN-09-001).
 * Os valores reais dependem da PD-04 (MEI ou CPF); enquanto não definidos, aparece o marcador.
 */
export const site = {
  name: "Durva Véus",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  legalName: process.env.NEXT_PUBLIC_STORE_LEGAL_NAME ?? "Durva Véus",
  document: process.env.NEXT_PUBLIC_STORE_DOCUMENT ?? "[CNPJ ou CPF — PD-04]",
  address: process.env.NEXT_PUBLIC_STORE_ADDRESS ?? "[Endereço — PD-04]",
  email: process.env.NEXT_PUBLIC_STORE_EMAIL ?? "contato@durvaveus.com.br",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "privacidade@durvaveus.com.br",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
} as const;

export function whatsappLink(message?: string): string | null {
  if (!site.whatsapp) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${site.whatsapp.replace(/\D/g, "")}${text}`;
}
