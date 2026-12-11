import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Carrinho", robots: { index: false } };

export default function CarrinhoPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-12 lg:py-12">
      <h1 className="font-display text-5xl lg:text-6xl">Carrinho</h1>
      <CartView />
    </div>
  );
}
