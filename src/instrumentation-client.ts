import * as Sentry from "@sentry/nextjs";
import { sentryPrivacyOptions } from "@/lib/sentry-options";

// Erros do navegador, sem dados pessoais e sem gravação de sessão (SEG-22).
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.05,
    ...sentryPrivacyOptions,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
