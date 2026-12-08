import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v7 as uuidv7 } from "uuid";

/** Fotos no Cloudflare R2 (AT-07). Upload direto do navegador por URL pré-assinada de curta duração (SEG-19). */

export const UPLOAD_RULES = {
  product: { maxBytes: 10 * 1024 * 1024, prefix: "veus" },
  review: { maxBytes: 5 * 1024 * 1024, prefix: "avaliacoes" },
} as const;
export type UploadKind = keyof typeof UPLOAD_RULES;

export const ALLOWED_IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
export type AllowedImageType = keyof typeof ALLOWED_IMAGE_TYPES;

let client: S3Client | null = null;
function s3(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) throw new Error("R2 não configurado.");
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
  return client;
}

export function validateUpload(kind: UploadKind, contentType: string, size: number): string | null {
  if (!(contentType in ALLOWED_IMAGE_TYPES)) return "Envie uma foto JPG, PNG ou WebP.";
  if (!Number.isInteger(size) || size <= 0) return "Arquivo inválido.";
  if (size > UPLOAD_RULES[kind].maxBytes)
    return `A foto pode ter até ${UPLOAD_RULES[kind].maxBytes / 1024 / 1024} MB.`;
  return null;
}

/** Nome gerado pelo servidor; tipo e tamanho entram na assinatura (o R2 recusa outro arquivo). */
export async function presignUpload(kind: UploadKind, contentType: AllowedImageType, size: number) {
  const bucket = process.env.R2_BUCKET;
  const publicBase = process.env.NEXT_PUBLIC_IMAGES_URL;
  if (!bucket || !publicBase) throw new Error("R2 não configurado.");
  const key = `${UPLOAD_RULES[kind].prefix}/${uuidv7()}.${ALLOWED_IMAGE_TYPES[contentType]}`;
  const uploadUrl = await getSignedUrl(
    s3(),
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
      CacheControl: "public, max-age=31536000, immutable",
    }),
    { expiresIn: 300 },
  );
  return { uploadUrl, publicUrl: `${publicBase.replace(/\/$/, "")}/${key}`, key };
}

/** Só aceita URL do nosso bucket público (evita gravar link externo como foto). */
export function isOwnImageUrl(url: string, kind?: UploadKind): boolean {
  const base = process.env.NEXT_PUBLIC_IMAGES_URL?.replace(/\/$/, "");
  if (!base) return false;
  const prefix = kind ? `${base}/${UPLOAD_RULES[kind].prefix}/` : `${base}/`;
  return url.startsWith(prefix) && /^[\w\-/.:]+$/.test(url) && !url.includes("..");
}

export async function deleteImage(url: string) {
  const base = process.env.NEXT_PUBLIC_IMAGES_URL?.replace(/\/$/, "");
  const bucket = process.env.R2_BUCKET;
  if (!base || !bucket || !url.startsWith(`${base}/`)) return;
  await s3().send(new DeleteObjectCommand({ Bucket: bucket, Key: url.slice(base.length + 1) }));
}
