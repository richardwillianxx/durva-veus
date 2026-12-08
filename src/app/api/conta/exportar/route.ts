import { getSession } from "@/server/auth/guards";
import { decideCustomer } from "@/server/auth/policy";
import { exportMyData } from "@/server/modules/contas/lgpd";

export const dynamic = "force-dynamic";

/** "Baixar meus dados" (RN-06-003): só a própria titular. */
export async function GET() {
  const session = await getSession();
  const decision = decideCustomer(session?.user);
  if (!decision.ok) return Response.json({ error: "não autenticado" }, { status: 401 });
  const data = await exportMyData(decision.userId);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="meus-dados-durva-veus.json"',
      "cache-control": "no-store",
    },
  });
}
