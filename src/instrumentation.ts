/** Ao iniciar o servidor (Node.js): Sentry e migrations pendentes. Ver instrumentation-node.ts. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./instrumentation-node");
}

export { captureRequestError as onRequestError } from "@sentry/nextjs";
