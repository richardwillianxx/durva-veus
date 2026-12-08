import { z } from "zod";
import { melhorEnvioBaseUrl, ShippingUnavailableError } from "./melhor-envio";

/**
 * Compra e impressão de etiqueta no Melhor Envio (RN-04-005): carrinho → checkout (saldo) → gerar → imprimir.
 * Sem nota fiscal no MVP: vai como declaração de conteúdo (non_commercial).
 */

export type LabelRequest = {
  orderId: string;
  serviceId: number;
  to: {
    name: string;
    phone: string;
    document: string;
    email: string;
    address: string;
    number: string;
    complement?: string;
    district: string;
    city: string;
    state: string;
    zipCode: string;
  };
  items: { name: string; quantity: number; unitPriceCents: number }[];
  volume: { widthCm: number; heightCm: number; lengthCm: number; weightGrams: number };
  insuranceCents: number;
};

function originFromEnv() {
  const e = process.env;
  const required = [
    "STORE_ORIGIN_NAME",
    "STORE_ORIGIN_PHONE",
    "STORE_ORIGIN_DOCUMENT",
    "STORE_ORIGIN_ADDRESS",
    "STORE_ORIGIN_NUMBER",
    "STORE_ORIGIN_DISTRICT",
    "STORE_ORIGIN_CITY",
    "STORE_ORIGIN_STATE",
    "STORE_ORIGIN_ZIP",
  ];
  for (const k of required)
    if (!e[k]) throw new ShippingUnavailableError(`Endereço de origem incompleto (${k}).`);
  const doc = e.STORE_ORIGIN_DOCUMENT!.replace(/\D/g, "");
  return {
    name: e.STORE_ORIGIN_NAME,
    phone: e.STORE_ORIGIN_PHONE!.replace(/\D/g, ""),
    email: e.NEXT_PUBLIC_STORE_EMAIL,
    ...(doc.length === 14 ? { company_document: doc } : { document: doc }),
    address: e.STORE_ORIGIN_ADDRESS,
    number: e.STORE_ORIGIN_NUMBER,
    district: e.STORE_ORIGIN_DISTRICT,
    city: e.STORE_ORIGIN_CITY,
    state_abbr: e.STORE_ORIGIN_STATE,
    country_id: "BR",
    postal_code: e.STORE_ORIGIN_ZIP!.replace(/\D/g, ""),
  };
}

async function me(path: string, body: unknown): Promise<unknown> {
  const token = process.env.MELHOR_ENVIO_TOKEN;
  if (!token) throw new ShippingUnavailableError("Melhor Envio não configurado.");
  const res = await fetch(`${melhorEnvioBaseUrl()}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "User-Agent": `Durva Veus (${process.env.NEXT_PUBLIC_STORE_EMAIL ?? "contato@durvaveus.com.br"})`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  }).catch((err: unknown) => {
    throw new ShippingUnavailableError(`Falha de conexão com o Melhor Envio: ${(err as Error).name}`);
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ShippingUnavailableError(`Melhor Envio respondeu ${res.status}`);
  return json;
}

/** Passo 1: coloca a etiqueta no carrinho do Melhor Envio. Devolve o ID do envio lá. */
export async function addLabelToCart(req: LabelRequest): Promise<string> {
  const raw = await me("/api/v2/me/cart", {
    service: req.serviceId,
    from: originFromEnv(),
    to: {
      name: req.to.name,
      phone: req.to.phone,
      email: req.to.email,
      document: req.to.document,
      address: req.to.address,
      number: req.to.number,
      complement: req.to.complement,
      district: req.to.district,
      city: req.to.city,
      state_abbr: req.to.state,
      country_id: "BR",
      postal_code: req.to.zipCode,
    },
    products: req.items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      unitary_value: i.unitPriceCents / 100,
    })),
    volumes: [
      {
        width: req.volume.widthCm,
        height: req.volume.heightCm,
        length: req.volume.lengthCm,
        weight: req.volume.weightGrams / 1000,
      },
    ],
    options: {
      insurance_value: req.insuranceCents / 100,
      receipt: false,
      own_hand: false,
      non_commercial: true,
      tags: [{ tag: req.orderId }],
    },
  });
  return z.object({ id: z.string() }).parse(raw).id;
}

/** Passos 2 a 4: paga com o saldo, gera e pede o link de impressão. Repetir é seguro (o ME recusa pagar duas vezes). */
export async function purchaseAndPrint(shipmentId: string): Promise<{ labelUrl: string }> {
  await me("/api/v2/me/shipment/checkout", { orders: [shipmentId] });
  await me("/api/v2/me/shipment/generate", { orders: [shipmentId] });
  const raw = await me("/api/v2/me/shipment/print", { mode: "private", orders: [shipmentId] });
  return { labelUrl: z.object({ url: z.string().url() }).parse(raw).url };
}

/** Volume único: soma os pesos e usa as maiores medidas, empilhando a altura. */
export function packageVolume(
  items: { quantity: number; weightGrams: number; widthCm: number; heightCm: number; lengthCm: number }[],
) {
  return items.reduce(
    (acc, i) => ({
      weightGrams: acc.weightGrams + i.weightGrams * i.quantity,
      widthCm: Math.max(acc.widthCm, i.widthCm),
      lengthCm: Math.max(acc.lengthCm, i.lengthCm),
      heightCm: acc.heightCm + i.heightCm * i.quantity,
    }),
    { weightGrams: 0, widthCm: 0, lengthCm: 0, heightCm: 0 },
  );
}
