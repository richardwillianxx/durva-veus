import { http, HttpResponse, delay } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { quoteMelhorEnvio, reaisToCents, ShippingUnavailableError } from "./melhor-envio";

const URL = "https://sandbox.melhorenvio.com.br/api/v2/me/shipment/calculate";
const server = setupServer();
const item = {
  id: "v1",
  widthCm: 20,
  heightCm: 3,
  lengthCm: 25,
  weightGrams: 150,
  unitPriceCents: 18990,
  quantity: 1,
};

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
beforeEach(() => {
  process.env.MELHOR_ENVIO_TOKEN = "token";
  process.env.STORE_ORIGIN_ZIP = "01001000";
  delete process.env.MELHOR_ENVIO_SANDBOX;
});

describe("RN-04-001 cotação do Melhor Envio", () => {
  it("deve converter reais da API em centavos sem ponto flutuante", () => {
    expect(reaisToCents("23.45")).toBe(2345);
    expect(reaisToCents("23,4")).toBe(2340);
    expect(reaisToCents(10)).toBe(1000);
    expect(() => reaisToCents("abc")).toThrow();
  });

  it("deve devolver opções ordenadas por preço e ignorar serviços com erro", async () => {
    let body: unknown;
    server.use(
      http.post(URL, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json([
          { id: 1, name: "PAC", price: "25.10", delivery_time: 8, company: { name: "Correios" } },
          {
            id: 2,
            name: "SEDEX",
            price: "48.90",
            custom_price: "45.00",
            delivery_time: 3,
            company: { name: "Correios" },
          },
          { id: 3, name: ".Package", error: "Serviço indisponível" },
        ]);
      }),
    );
    const options = await quoteMelhorEnvio("20040002", [item]);
    expect(options.map((o) => [o.name, o.priceCents])).toEqual([
      ["PAC", 2510],
      ["SEDEX", 4500],
    ]);
    expect(body).toMatchObject({ from: { postal_code: "01001000" }, to: { postal_code: "20040002" } });
  });

  it("deve falhar de forma controlada quando a API responde 4xx ou 5xx", async () => {
    server.use(http.post(URL, () => new HttpResponse(null, { status: 500 })));
    await expect(quoteMelhorEnvio("20040002", [item])).rejects.toBeInstanceOf(ShippingUnavailableError);
    server.use(http.post(URL, () => HttpResponse.json({ message: "Unauthenticated" }, { status: 401 })));
    await expect(quoteMelhorEnvio("20040002", [item])).rejects.toBeInstanceOf(ShippingUnavailableError);
  });

  it("deve falhar quando a API demora além do limite", async () => {
    server.use(
      http.post(URL, async () => {
        await delay(500);
        return HttpResponse.json([]);
      }),
    );
    await expect(quoteMelhorEnvio("20040002", [item], { timeoutMs: 50 })).rejects.toBeInstanceOf(
      ShippingUnavailableError,
    );
  });

  it("deve recusar resposta em formato inesperado", async () => {
    server.use(http.post(URL, () => HttpResponse.json({ foo: 1 })));
    await expect(quoteMelhorEnvio("20040002", [item])).rejects.toBeInstanceOf(ShippingUnavailableError);
  });
});
