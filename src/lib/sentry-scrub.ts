import type { ErrorEvent } from "@sentry/nextjs";

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const CPF = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g;
const PHONE = /\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/g;
const CEP = /\b\d{5}-?\d{3}\b/g;

export function scrubText(value: string): string {
  return value
    .replace(EMAIL, "[email]")
    .replace(CPF, "[cpf]")
    .replace(PHONE, "[telefone]")
    .replace(CEP, "[cep]");
}

/** Remove dados pessoais antes de enviar ao Sentry (SEG-22, TO-18). */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  delete event.user;
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    delete event.request.headers;
    delete event.request.query_string;
    if (event.request.url) event.request.url = event.request.url.split("?")[0];
  }
  if (event.message) event.message = scrubText(event.message);
  for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = scrubText(ex.value);
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs.map((b) => ({
      ...b,
      message: b.message ? scrubText(b.message) : b.message,
      data: undefined,
    }));
  }
  delete event.extra;
  return event;
}
