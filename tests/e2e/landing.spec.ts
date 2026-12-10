import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** LOJ-01: landing imersiva. Movimento, modo sem movimento, acessibilidade e caminho para a loja. */
async function dismissCookies(page: import("@playwright/test").Page) {
  // O banner aparece depois da hidratação; esperar por ele evita que cubra o botão no celular.
  await page.getByRole("button", { name: "Recusar" }).click();
  await expect(page.getByRole("dialog", { name: "Cookies" })).toBeHidden();
}

test.describe("LOJ-01 landing", () => {
  test("deve mostrar o título e levar à loja quando a pessoa clica em Entrar na loja", async ({ page }) => {
    await page.goto("/");
    await dismissCookies(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Delicadeza");
    await page.getByRole("main").getByRole("link", { name: "Entrar na loja" }).first().click();
    await expect(page).toHaveURL(/\/veus$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test("deve levar à loja pelo botão final com a animação do arco", async ({ page }) => {
    await page.goto("/");
    await dismissCookies(page);
    const cta = page.locator("#cta-titulo").locator("..").getByRole("link", { name: "Entrar na loja" });
    await cta.scrollIntoViewIfNeeded();
    await cta.click();
    await expect(page).toHaveURL(/\/veus$/, { timeout: 5000 });
  });

  test("deve manter a identificação da vendedora no rodapé (RN-09-001)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("contentinfo")).toContainText("Durva Véus");
  });

  test("deve mostrar todo o texto, sem seções presas, quando a pessoa prefere menos movimento", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await dismissCookies(page);
    await expect(page.getByRole("heading", { name: /Leve como uma oração/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Cada detalhe, um cuidado/ })).toBeVisible();
    await expect(page.getByTestId("veil-canvas")).toHaveCount(0);
    await expect(page.getByTestId("custom-cursor")).toHaveCount(0);
    const story = await page.locator("section.story").evaluate((el) => el.getBoundingClientRect().height);
    const vh = await page.evaluate(() => window.innerHeight);
    expect(story).toBeLessThan(vh * 2.5);
  });

  test("TO-20 / sem violações graves, inclusive no modo sem movimento", async ({ page }) => {
    for (const motion of ["no-preference", "reduce"] as const) {
      await page.emulateMedia({ reducedMotion: motion });
      await page.goto("/");
      if (motion === "no-preference") await dismissCookies(page); // a recusa fica gravada no cookie
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${motion} ${v.id}: ${v.nodes.length}`)).toEqual([]);
    }
  });
});
