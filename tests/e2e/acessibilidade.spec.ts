import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { settleAnimations } from "./helpers";

/** TO-20: páginas principais sem violações graves de acessibilidade, nos três tamanhos (projetos do config). */
const pages = [
  "/",
  "/veus",
  "/busca?q=veu",
  "/carrinho",
  "/checkout",
  "/entrar",
  "/criar-conta",
  "/sobre",
  "/como-usar",
  "/contato",
  "/politicas/privacidade",
];

for (const path of pages) {
  test(`TO-20 ${path} sem violações graves`, async ({ page }) => {
    await page.goto(path);
    // Fecha o banner de cookies para analisar a página (o banner é analisado no teste abaixo).
    const recusar = page.getByRole("button", { name: "Recusar" });
    if (await recusar.isVisible().catch(() => false)) await recusar.click();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test("TO-20 banner de cookies sem violações graves", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: "Cookies" })).toBeVisible();
  const results = await new AxeBuilder({ page }).include('[aria-labelledby="cookies-titulo"]').analyze();
  expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
});

test("TO-20 página do véu sem violações graves", async ({ page }) => {
  await page.goto("/veus");
  const first = page.locator('a[href^="/veus/"]').first();
  test.skip((await first.count()) === 0, "sem véus cadastrados");
  await first.click();
  await page
    .getByRole("button", { name: "Recusar" })
    .click()
    .catch(() => {});
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(
    results.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id),
  ).toEqual([]);
});
