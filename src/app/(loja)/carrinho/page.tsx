import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Carrinho", robots: { index: false } };

export default function CarrinhoPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-12 lg:py-12">
      <h1 className="text-2xl font-light tracking-wide">Carrinho</h1>
      <CartView />
    </div>
  );
}
