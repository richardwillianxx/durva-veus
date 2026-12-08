import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ShippingUnavailableError } from "./melhor-envio";
import { addLabelToCart, packageVolume, purchaseAndPrint } from "./melhor-envio-label";

const BASE = "https://sandbox.melhorenvio.com.br/api/v2/me";
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const origin = {
  STORE_ORIGIN_NAME: "Durva Véus",
  STORE_ORIGIN_PHONE: "(11) 99999-0000",
  STORE_ORIGIN_DOCUMENT: "529.982.247-25",
  STORE_ORIGIN_ADDRESS: "Rua da Loja",
  STORE_ORIGIN_NUMBER: "10",
  STORE_ORIGIN_DISTRICT: "Centro",
  STORE_ORIGIN_CITY: "São Paulo",
  STORE_ORIGIN_STATE: "SP",
  STORE_ORIGIN_ZIP: "01001-000",
};
const req = {
  orderId: "pedido-1",
  serviceId: 1,
  to: {
    name: "Maria",
    phone: "21999998888",
    document: "52998224725",
    email: "m@e.com",
    address: "Rua A",
    number: "1",
    district: "Centro",
    city: "Rio",
    state: "RJ",
    zipCode: "20040002",
  },
  items: [{ name: "Véu", quantity: 2, unitPriceCents: 18990 }],
  volume: { widthCm: 20, heightCm: 6, lengthCm: 25, weightGrams: 300 },
  insuranceCents: 37980,
};

beforeEach(() => {
  Object.assign(process.env, origin, { MELHOR_ENVIO_TOKEN: "t" });
  delete process.env.MELHOR_ENVIO_SANDBOX;
});

describe("RN-04-005 etiqueta no Melhor Envio", () => {
  it("deve montar o volume único somando peso e empilhando a altura", () => {
    expect(
      packageVolume([
        { quantity: 2, weightGrams: 150, widthCm: 20, heightCm: 3, lengthCm: 25 },
        { quantity: 1, weightGrams: 100, widthCm: 30, heightCm: 2, lengthCm: 10 },
      ]),
    ).toEqual({
      weightGrams: 400,
      widthCm: 30,
      lengthCm: 25,
      heightCm: 8,
    });
  });

  it("deve enviar origem, destino, declaração de conteúdo e valor segurado em reais", async () => {
    let body: Record<string, unknown> = {};
    server.use(
      http.post(`${BASE}/cart`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ id: "abc-123" });
      }),
    );
    expect(await addLabelToCart(req)).toBe("abc-123");
    expect(body).toMatchObject({
      service: 1,
      from: { postal_code: "01001000", document: "52998224725", phone: "11999990000" },
      to: { postal_code: "20040002" },
      options: { insurance_value: 379.8, non_commercial: true },
      volumes: [{ weight: 0.3 }],
    });
  });

  it("deve pagar, gerar e devolver o link de impressão", async () => {
    const calls: string[] = [];
    server.use(
      http.post(`${BASE}/shipment/checkout`, () => (calls.push("checkout"), HttpResponse.json({}))),
      http.post(`${BASE}/shipment/generate`, () => (calls.push("generate"), HttpResponse.json({}))),
      http.post(
        `${BASE}/shipment/print`,
        () => (calls.push("print"), HttpResponse.json({ url: "https://melhorenvio.com.br/imprimir/x" })),
      ),
    );
    expect(await purchaseAndPrint("abc-123")).toEqual({ labelUrl: "https://melhorenvio.com.br/imprimir/x" });
    expect(calls).toEqual(["checkout", "generate", "print"]);
  });

  it("deve falhar de forma controlada sem saldo ou com origem incompleta", async () => {
    server.use(
      http.post(`${BASE}/shipment/checkout`, () =>
        HttpResponse.json({ error: "Saldo insuficiente" }, { status: 422 }),
      ),
    );
    await expect(purchaseAndPrint("abc")).rejects.toBeInstanceOf(ShippingUnavailableError);
    delete process.env.STORE_ORIGIN_ZIP;
    await expect(addLabelToCart(req)).rejects.toBeInstanceOf(ShippingUnavailableError);
  });
});
