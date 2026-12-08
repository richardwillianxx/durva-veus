import { handleMercadoPagoWebhook } from "@/server/modules/pedidos/webhook";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return handleMercadoPagoWebhook(req);
}
