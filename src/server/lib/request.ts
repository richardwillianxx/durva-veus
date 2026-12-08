import { headers } from "next/headers";

/** IP da cliente atrás da Cloudflare (usado só para limite de requisições e hash de consentimento). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
