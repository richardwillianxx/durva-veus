/** Ao iniciar o servidor (Node.js), aplica as migrations pendentes. Ver instrumentation-node.ts. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./instrumentation-node");
}
