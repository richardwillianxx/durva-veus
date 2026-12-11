"use client";

import { create } from "zustand";

/** Carrinho lateral (LOJ-03/LOJ-04): só controla se está aberta; o conteúdo vem do carrinho e do servidor. */
type CartDrawerState = {
  open: boolean;
  /** Abriu porque a pessoa acabou de adicionar um véu (mostra a confirmação). */
  justAdded: boolean;
  show: (opts?: { justAdded?: boolean }) => void;
  hide: () => void;
};

export const useCartDrawer = create<CartDrawerState>()((set) => ({
  open: false,
  justAdded: false,
  show: (opts) => set({ open: true, justAdded: !!opts?.justAdded }),
  hide: () => set({ open: false, justAdded: false }),
}));
