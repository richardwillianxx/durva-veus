import type { ErrorEvent } from "@sentry/nextjs";
import { scrubEvent } from "./sentry-scrub";

type HttpBody = "incomingRequest" | "outgoingRequest" | "incomingResponse" | "outgoingResponse";

/** Configuração comum do Sentry: nada de usuário, cookies, cabeçalhos, query ou corpo (SEG-22, TO-18). */
export const sentryPrivacyOptions: {
  dataCollection: {
    userInfo: boolean;
    cookies: boolean;
    httpHeaders: boolean;
    urlQueryParams: boolean;
    httpBodies: HttpBody[];
  };
  beforeSend: (event: ErrorEvent) => ErrorEvent;
} = {
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    urlQueryParams: false,
    httpBodies: [],
  },
  beforeSend: scrubEvent,
};
