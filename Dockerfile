# syntax=docker/dockerfile:1.7
# Imagem de produção (AT-02: Coolify na VPS). Node LTS, usuário sem root (SEG-07).
ARG NODE_VERSION=26-alpine

FROM node:${NODE_VERSION} AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:${NODE_VERSION} AS build
WORKDIR /app
RUN corepack enable
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Variáveis NEXT_PUBLIC_* entram no bundle: passe como build args no Coolify (nada secreto aqui).
ARG NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_IMAGES_URL NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY NEXT_PUBLIC_TURNSTILE_SITE_KEY \
    NEXT_PUBLIC_GA4_ID NEXT_PUBLIC_META_PIXEL_ID NEXT_PUBLIC_SENTRY_DSN NEXT_PUBLIC_STORE_LEGAL_NAME NEXT_PUBLIC_STORE_DOCUMENT \
    NEXT_PUBLIC_STORE_ADDRESS NEXT_PUBLIC_STORE_EMAIL NEXT_PUBLIC_PRIVACY_EMAIL NEXT_PUBLIC_WHATSAPP_NUMBER NEXT_PUBLIC_INSTAGRAM_URL
RUN pnpm build

# Scripts de operação (admin:create, db:seed só fora de produção) rodam a partir desta etapa:
#   docker build --target tools -t durva-tools . && docker run --rm --env-file ... durva-tools pnpm admin:create
FROM build AS tools
CMD ["pnpm", "db:migrate"]

FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/drizzle ./drizzle
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]
