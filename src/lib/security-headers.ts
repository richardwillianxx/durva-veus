/**
 * Cabeçalhos de segurança (SEG-17). A CSP lista só os serviços usados:
 * Mercado Pago (Bricks), Turnstile, GA4/Meta (carregados só após o aceite, RN-09-002),
 * fotos no R2 e Sentry.
 *
 * script-src usa 'unsafe-inline' porque as páginas são estáticas (SSG/ISR, bom para SEO)
 * e nonce exigiria renderização dinâmica em todas elas. A mitigação é a lista fechada de
 * domínios, nenhum HTML de usuário sem escape e nenhum 'unsafe-eval' em produção.
 */
export function buildCsp(opts: { isDev: boolean; imageHosts?: string[]; sentryHost?: string }): string {
  const mp = ["https://*.mercadopago.com", "https://*.mercadolibre.com", "https://*.mlstatic.com"];
  const turnstile = "https://challenges.cloudflare.com";
  const ga = ["https://www.googletagmanager.com", "https://*.google-analytics.com"];
  const meta = ["https://connect.facebook.net", "https://www.facebook.com"];
  const images = opts.imageHosts ?? [];
  const sentry = opts.sentryHost ? [opts.sentryHost] : [];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(opts.isDev ? ["'unsafe-eval'"] : []),
      ...mp,
      turnstile,
      ...ga,
      ...meta,
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...images, ...mp, ...ga, "https://www.facebook.com"],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      // Upload direto das fotos para o R2 por URL pré-assinada (SEG-19).
      "https://*.r2.cloudflarestorage.com",
      ...mp,
      ...ga,
      "https://www.facebook.com",
      ...sentry,
      ...(opts.isDev ? ["ws:"] : []),
    ],
    "frame-src": [...mp, turnstile, "https://www.youtube-nocookie.com"],
    "form-action": ["'self'", ...mp],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    ...(opts.isDev ? {} : { "upgrade-insecure-requests": [] }),
  };

  return Object.entries(directives)
    .map(([k, v]) => (v.length ? `${k} ${v.join(" ")}` : k))
    .join("; ");
}

export function securityHeaders(opts: { isDev: boolean; imageHosts?: string[]; sentryHost?: string }) {
  const headers = [
    { key: "Content-Security-Policy", value: buildCsp(opts) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(self)",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ];
  if (!opts.isDev) {
    headers.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" });
  }
  return headers;
}
