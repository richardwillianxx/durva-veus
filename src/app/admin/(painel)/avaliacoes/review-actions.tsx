"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { moderateReviewAction } from "../actions";

export function ReviewActions({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const act = (s: "approved" | "rejected" | "removed") =>
    start(async () => void (await moderateReviewAction(id, s)));
  return (
    <div className="flex gap-2 sm:flex-col">
      {status === "pending" && (
        <>
          <Button disabled={pending} onClick={() => act("approved")}>
            Aprovar
          </Button>
          <Button variant="outline" disabled={pending} onClick={() => act("rejected")}>
            Recusar
          </Button>
        </>
      )}
      {status === "approved" && (
        <Button variant="outline" disabled={pending} onClick={() => act("removed")}>
          Remover (pedido da cliente)
        </Button>
      )}
    </div>
  );
}
