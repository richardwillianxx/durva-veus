import { z } from "zod";
import { getSession } from "@/server/auth/guards";
import { decideAdmin } from "@/server/auth/policy";
import { presignUpload, validateUpload, type AllowedImageType } from "@/server/integrations/r2";
import { rateLimit } from "@/server/lib/rate-limit";
import { clientIp } from "@/server/lib/request";

export const dynamic = "force-dynamic";

const schema = z.object({
  kind: z.enum(["product", "review"]),
  contentType: z.string().max(50),
  size: z.int(),
});

function problem(status: number, title: string) {
  return Response.json(
    { type: "about:blank", title, status },
    { status, headers: { "content-type": "application/problem+json" } },
  );
}

/**
 * URL pré-assinada para foto (SEG-19). Foto de véu: só admin com 2FA.
 * Foto de avaliação: qualquer visitante com limite por IP; a URL só vale se a avaliação for aceita depois.
 */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return problem(400, "Pedido inválido.");
  const { kind, contentType, size } = parsed.data;
  if (kind === "product") {
    const session = await getSession();
    if (!decideAdmin(session?.user).ok) return problem(403, "Acesso negado.");
  } else if (!rateLimit(`upload:${await clientIp()}`, 10, 10 * 60_000)) {
    return problem(429, "Muitos envios. Aguarde alguns minutos.");
  }
  const error = validateUpload(kind, contentType, size);
  if (error) return problem(400, error);
  try {
    return Response.json(await presignUpload(kind, contentType as AllowedImageType, size));
  } catch {
    return problem(503, "Envio de fotos indisponível no momento.");
  }
}
