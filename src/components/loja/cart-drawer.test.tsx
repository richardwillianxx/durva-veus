import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const priceCartAction = vi.fn();
vi.mock("@/app/(loja)/carrinho/actions", () => ({
  priceCartAction: (lines: unknown) => priceCartAction(lines),
}));
vi.mock("next/image", () => ({ default: (p: { alt: string }) => <span role="img" aria-label={p.alt} /> }));

import { useCart } from "@/lib/cart-store";
import { useCartDrawer } from "@/lib/cart-drawer-store";
import { CartDrawer } from "./cart-drawer";

const line = {
  variantId: "v1",
  productId: "p1",
  productName: "Mantilha Renda Chantilly",
  productSlug: "mantilha-renda-chantilly",
  variantLabel: "Branco · Médio",
  unitPriceCents: 18990,
  quantity: 2,
  lineTotalCents: 37980,
  stock: 5,
  imageUrl: null,
  weightGrams: 100,
  lengthCm: 20,
  widthCm: 15,
  heightCm: 3,
};

describe("LOJ-04 carrinho lateral", () => {
  beforeEach(() => {
    useCart.getState().clear();
    useCartDrawer.getState().hide();
    priceCartAction.mockReset();
  });

  it("deve mostrar o véu e o subtotal calculados pelo servidor quando a pessoa adiciona um véu", async () => {
    priceCartAction.mockResolvedValue({
      ok: true,
      cart: { lines: [line], problems: [], subtotalCents: 37980 },
    });
    useCart.getState().add("v1", 2);
    render(<CartDrawer />);
    useCartDrawer.getState().show({ justAdded: true });
    const dialog = await screen.findByRole("dialog", { name: "Carrinho" });
    expect(dialog).toHaveTextContent("Adicionado ao carrinho");
    await waitFor(() => expect(dialog).toHaveTextContent("Mantilha Renda Chantilly"));
    expect(dialog).toHaveTextContent("R$ 379,80");
    expect(priceCartAction).toHaveBeenCalledWith([{ variantId: "v1", quantity: 2 }]);
    expect(screen.getByRole("link", { name: "Finalizar compra" })).toHaveAttribute("href", "/checkout");
  });

  it("deve fechar quando a pessoa clica em Continuar comprando", async () => {
    priceCartAction.mockResolvedValue({
      ok: true,
      cart: { lines: [line], problems: [], subtotalCents: 37980 },
    });
    useCart.getState().add("v1", 2);
    render(<CartDrawer />);
    useCartDrawer.getState().show();
    await userEvent.click(await screen.findByRole("button", { name: "Continuar comprando" }));
    expect(useCartDrawer.getState().open).toBe(false);
    expect(screen.queryByRole("dialog", { name: "Carrinho" })).not.toBeInTheDocument();
  });

  it("deve mostrar o carrinho vazio com link para os véus quando não há itens", async () => {
    render(<CartDrawer />);
    useCartDrawer.getState().show();
    const dialog = await screen.findByRole("dialog", { name: "Carrinho" });
    expect(dialog).toHaveTextContent("Seu carrinho está vazio.");
    expect(screen.getByRole("link", { name: "Ver véus" })).toHaveAttribute("href", "/veus");
    expect(priceCartAction).not.toHaveBeenCalled();
  });
});
