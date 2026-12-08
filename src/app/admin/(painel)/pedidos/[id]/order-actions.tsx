"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { OrderStatus } from "@/server/db/schema";
import {
  advanceOrderAction,
  cancelOrderAction,
  clearReviewAction,
  createLabelAction,
  resyncPaymentAction,
} from "../../actions";

export function OrderActions({
  orderId,
  status,
  shippingMethod,
  needsReview,
  hasLabel,
}: {
  orderId: string;
  status: OrderStatus;
  shippingMethod: "pickup" | "melhor_envio";
  needsReview: boolean;
  hasLabel: boolean;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [tracking, setTracking] = useState("");
  const [reason, setReason] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message?: string; labelUrl?: string }>) =>
    start(async () => {
      const r = await fn();
      setMsg(r.message ?? (r.ok ? "Feito." : "Não foi possível."));
      if (r.ok && r.labelUrl) window.open(r.labelUrl, "_blank", "noopener");
    });

  const canCancel = ["awaiting_payment", "paid", "ready_for_pickup", "label_created", "canceled"].includes(
    status,
  );

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-xs tracking-[0.2em] uppercase">Ações</h2>
      {status === "paid" && shippingMethod === "pickup" && (
        <Button disabled={pending} onClick={() => run(() => advanceOrderAction(orderId, "ready_for_pickup"))}>
          Marcar pronto para retirada
        </Button>
      )}
      {status === "ready_for_pickup" && (
        <Button disabled={pending} onClick={() => run(() => advanceOrderAction(orderId, "delivered"))}>
          Marcar como retirado
        </Button>
      )}
      {(status === "paid" || status === "label_created") &&
        shippingMethod === "melhor_envio" &&
        !hasLabel && (
          <Button disabled={pending} onClick={() => run(() => createLabelAction(orderId))}>
            Gerar etiqueta
          </Button>
        )}
      {status === "label_created" && (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => advanceOrderAction(orderId, "shipped", tracking));
          }}
        >
          <Label>
            Código de rastreio
            <Input value={tracking} onChange={(e) => setTracking(e.target.value)} />
          </Label>
          <Button type="submit" disabled={pending}>
            Marcar como enviado
          </Button>
        </form>
      )}
      {status === "shipped" && (
        <Button disabled={pending} onClick={() => run(() => advanceOrderAction(orderId, "delivered"))}>
          Marcar como entregue
        </Button>
      )}
      {status === "return_requested" && (
        <p className="text-sm">A cliente desistiu. Quando o véu voltar, use “Reembolsar” abaixo.</p>
      )}
      {(status === "awaiting_payment" || status === "canceled" || status === "return_requested") && (
        <Button variant="outline" disabled={pending} onClick={() => run(() => resyncPaymentAction(orderId))}>
          Reconsultar pagamento
        </Button>
      )}
      {needsReview && (
        <Button variant="outline" disabled={pending} onClick={() => run(() => clearReviewAction(orderId))}>
          Marcar revisão como resolvida
        </Button>
      )}
      {(canCancel || status === "return_requested") &&
        (confirmCancel ? (
          <form
            className="border-border flex flex-col gap-2 border-t pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => cancelOrderAction(orderId, reason));
            }}
          >
            <Label>
              Motivo
              <Input value={reason} onChange={(e) => setReason(e.target.value)} required />
            </Label>
            <Button type="submit" disabled={pending || !reason.trim()}>
              {status === "awaiting_payment"
                ? "Confirmar cancelamento"
                : "Confirmar cancelamento e reembolso"}
            </Button>
          </form>
        ) : (
          <Button variant="danger" className="px-0" onClick={() => setConfirmCancel(true)}>
            {status === "return_requested" || status === "canceled" ? "Reembolsar" : "Cancelar pedido"}
          </Button>
        ))}
      <p role="status" className="min-h-5 text-sm">
        {msg}
      </p>
    </Card>
  );
}
