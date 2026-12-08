import { createHash, createHmac, randomBytes } from "node:crypto";

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Hash do IP com segredo (prova de consentimento sem guardar o IP em claro). */
export function hashIp(ip: string): string {
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "dev")
    .update(ip)
    .digest("hex");
}
