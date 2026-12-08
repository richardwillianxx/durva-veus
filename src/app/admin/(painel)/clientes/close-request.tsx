"use client";

import { useTransition } from "react";
import { closeDataRequestAction } from "../actions";

export function CloseRequest({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <span className="flex gap-3">
      <button
        type="button"
        disabled={pending}
        className="underline"
        onClick={() => start(async () => void (await closeDataRequestAction(id, "done", "")))}
      >
        Marcar atendido
      </button>
    </span>
  );
}
