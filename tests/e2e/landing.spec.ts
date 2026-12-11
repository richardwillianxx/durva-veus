import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { settleAnimations } from "./helpers";

/** LOJ-01: página inicial no visual moderno. Caminho para a loja, carrinho lateral, acessibilidade. */
async function dismissCookies(page: import("@playwright/test").Page) {
  // O banner aparece depois da hidratação; esperar por ele evita que cubra os botões no celular.
  await page.getByRole("button", { name: "Recusar" }).click();
  await expect(page.getByRole("dialog", { name: "Cookies" })).toBeHidden();
}

test.describe("LOJ-01 página inicial", () => {
  test("deve mostrar o título e levar à loja quando a pessoa clica em Entrar na loja", async ({ page }) => {
    await page.goto("/");
    await dismissCookies(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Delicadeza");
    await page.getByRole("main").getByRole("link", { name: "Entrar na loja" }).click();
    await expect(page).toHaveURL(/\/veus$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test("deve manter a identificação da vendedora no rodapé (RN-09-001)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("contentinfo")).toContainText("Durva Véus");
  });

  test("deve abrir o carrinho lateral pelo ícone da sacola e fechar com Esc", async ({ page }) => {
    await page.goto("/");
    await dismissCookies(page);
    await page.getByRole("link", { name: /^Carrinho/ }).click();
    const carrinho = page.getByRole("dialog", { name: "Carrinho" });
    await expect(carrinho).toContainText("Seu carrinho está vazio.");
    await page.keyboard.press("Escape");
    await expect(carrinho).toBeHidden();
  });

  test("TO-20 / sem violações graves, com e sem movimento", async ({ page }) => {
    for (const motion of ["no-preference", "reduce"] as const) {
      await page.emulateMedia({ reducedMotion: motion });
      await page.goto("/");
      if (motion === "no-preference") await dismissCookies(page); // a recusa fica gravada no cookie
      await settleAnimations(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${motion} ${v.id}: ${v.nodes.length}`)).toEqual([]);
    }
  });
});
