import { expect, test } from "@playwright/test";

/**
 * TO-19 (parcial): jornada de compra até a criação do pedido com Pix e retirada.
 * A confirmação do pagamento exige o sandbox do Mercado Pago (E2E_MP_SANDBOX=1, chaves de teste e
 * Turnstile de teste) e é feita antes de cada lançamento, em celular e desktop.
 */
test("TO-19 do véu ao checkout, com total calculado no servidor", async ({ page }) => {
  await page.goto("/veus");
  const first = page.locator('a[href^="/veus/"]').first();
  test.skip((await first.count()) === 0, "sem véus cadastrados");
  await page
    .getByRole("button", { name: "Recusar" })
    .click()
    .catch(() => {});
  await first.click();
  const add = page.getByRole("button", { name: "Adicionar ao carrinho" });
  test.skip(!(await add.isVisible()), "véu esgotado");
  await add.click();
  // O carrinho lateral abre com o véu e o subtotal calculado no servidor (LOJ-04).
  const carrinho = page.getByRole("dialog", { name: "Carrinho" });
  await expect(carrinho).toContainText("Adicionado ao carrinho");
  await expect(carrinho.getByText("Subtotal")).toBeVisible();
  await carrinho.getByRole("button", { name: "Continuar comprando" }).click();
  await expect(carrinho).toBeHidden();

  await page.goto("/carrinho");
  await expect(page.getByText("Subtotal")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Finalizar compra" }).click();

  await page.getByLabel("Nome completo").fill("Maria Silva");
  await page.getByRole("textbox", { name: "E-mail" }).fill("maria.teste@exemplo.com");
  await page.getByLabel("Celular com DDD").fill("21999998888");
  await page.getByRole("textbox", { name: /CPF/ }).fill("52998224725");
  await page.getByRole("textbox", { name: "CEP" }).fill("20040002");
  await page.getByRole("button", { name: "Calcular frete" }).click();
  await page.getByText("Retirada em mãos (grátis)").click();
  await expect(page.getByRole("button", { name: /Pagar R\$/ })).toBeVisible();
  // Caixa de novidades vem desmarcada (TO-14).
  await expect(page.getByRole("checkbox", { name: /novidades/ })).not.toBeChecked();

  test.skip(!process.env.E2E_MP_SANDBOX, "pagamento real só com o sandbox do Mercado Pago");
  await page.getByRole("button", { name: /Pagar R\$/ }).click();
  await page.waitForURL(/\/pedido\//);
  await expect(page.getByRole("img", { name: "QR code do Pix" })).toBeVisible();
});
