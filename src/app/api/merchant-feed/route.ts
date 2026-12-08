import { buildMerchantFeed } from "@/server/modules/catalogo/merchant-feed";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(await buildMerchantFeed(), {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
