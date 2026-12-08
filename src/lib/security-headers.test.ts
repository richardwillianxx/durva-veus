import { describe, expect, it } from "vitest";
import { buildCsp, securityHeaders } from "./security-headers";

describe("SEG-17 cabeçalhos de segurança", () => {
  it("deve proibir o site dentro de iframe de terceiros", () => {
    const csp = buildCsp({ isDev: false });
    expect(csp).toContain("frame-ancestors 'none'");
    expect(securityHeaders({ isDev: false })).toContainEqual({ key: "X-Frame-Options", value: "DENY" });
  });
  it("não deve permitir unsafe-eval em produção", () => {
    expect(buildCsp({ isDev: false })).not.toContain("unsafe-eval");
  });
  it("deve liberar Mercado Pago e Turnstile e bloquear objetos", () => {
    const csp = buildCsp({ isDev: false });
    expect(csp).toContain("https://*.mercadopago.com");
    expect(csp).toContain("https://challenges.cloudflare.com");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toMatch(/connect-src [^;]*https:\/\/\*\.r2\.cloudflarestorage\.com/);
  });
  it("deve enviar HSTS só em produção", () => {
    expect(securityHeaders({ isDev: false }).some((h) => h.key === "Strict-Transport-Security")).toBe(true);
    expect(securityHeaders({ isDev: true }).some((h) => h.key === "Strict-Transport-Security")).toBe(false);
  });
});
