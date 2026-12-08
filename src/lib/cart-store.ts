"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** O carrinho guarda só IDs de variação e quantidades (RN-02-001); preço vem sempre do servidor. */
export type CartLine = { variantId: string; quantity: number };

export const MAX_QTY_PER_LINE = 10;

type CartState = {
  lines: CartLine[];
  add: (variantId: string, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY_PER_LINE, Math.trunc(n)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (variantId, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === variantId);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.variantId === variantId ? { ...l, quantity: clamp(l.quantity + quantity) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { variantId, quantity: clamp(quantity) }] };
        }),
      setQuantity: (variantId, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(quantity) } : l)),
        })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "durva-carrinho", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((acc, l) => acc + l.quantity, 0);
}
