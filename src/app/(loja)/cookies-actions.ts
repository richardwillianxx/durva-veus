"use server";

import { z } from "zod";
import { commerce } from "@/lib/config";
import { db } from "@/server/db";
import { consents } from "@/server/db/schema";
import { getSession } from "@/server/auth/guards";
import { hashIp } from "@/server/lib/crypto";
import { rateLimit } from "@/server/lib/rate-limit";
import { clientIp } from "@/server/lib/request";

/** Prova da escolha de cookies (TO-14): tipo, aceite, versão da política, hash do IP. */
export async function recordCookieConsentAction(input: unknown) {
  const parsed = z.object({ analytics: z.boolean(), marketing: z.boolean() }).safeParse(input);
  if (!parsed.success) return;
  const ip = await clientIp();
  if (!rateLimit(`cookies:${ip}`, 10, 60_000)) return;
  const session = await getSession();
  await db.insert(consents).values([
    {
      userId: session?.user.id ?? null,
      type: "cookies_analytics",
      granted: parsed.data.analytics,
      policyVersion: commerce.policyVersion,
      ipHash: hashIp(ip),
    },
    {
      userId: session?.user.id ?? null,
      type: "cookies_marketing",
      granted: parsed.data.marketing,
      policyVersion: commerce.policyVersion,
      ipHash: hashIp(ip),
    },
  ]);
}
