import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/(loja)/cookies-actions", () => ({ recordCookieConsentAction: vi.fn(async () => {}) }));
vi.mock("next/script", () => ({
  default: (props: { id?: string; src?: string; "data-testid"?: string }) => (
    <span data-testid={props["data-testid"] ?? props.id} data-src={props.src} />
  ),
}));

import { recordCookieConsentAction } from "@/app/(loja)/cookies-actions";
import { Analytics } from "./analytics";
import { CookieBanner } from "./cookie-banner";

function clearCookies() {
  document.cookie = "durva_cookies=; Max-Age=0; Path=/";
}

describe("TO-14 cookies e consentimento", () => {
  beforeEach(() => {
    clearCookies();
    vi.mocked(recordCookieConsentAction).mockClear();
  });

  it("não deve carregar GA4 nem Pixel antes do aceite", () => {
    render(
      <>
        <CookieBanner />
        <Analytics ga4Id="G-TESTE123" pixelId="123456" />
      </>,
    );
    expect(screen.getByRole("dialog", { name: "Cookies" })).toBeInTheDocument();
    expect(screen.queryByTestId("ga4")).toBeNull();
    expect(screen.queryByTestId("meta-pixel")).toBeNull();
  });

  it("deve oferecer recusar com o mesmo destaque de aceitar e não carregar nada ao recusar", async () => {
    render(
      <>
        <CookieBanner />
        <Analytics ga4Id="G-TESTE123" pixelId="123456" />
      </>,
    );
    const recusar = screen.getByRole("button", { name: "Recusar" });
    const aceitar = screen.getByRole("button", { name: "Aceitar" });
    expect(recusar.className).toBe(aceitar.className);
    await userEvent.click(recusar);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByTestId("ga4")).toBeNull();
    expect(recordCookieConsentAction).toHaveBeenCalledWith({ analytics: false, marketing: false });
  });

  it("deve carregar só depois do aceite e registrar a escolha", async () => {
    render(
      <>
        <CookieBanner />
        <Analytics ga4Id="G-TESTE123" pixelId="123456" />
      </>,
    );
    await act(async () => {
      await userEvent.click(screen.getByRole("button", { name: "Aceitar" }));
    });
    expect(screen.getByTestId("ga4")).toBeInTheDocument();
    expect(screen.getByTestId("meta-pixel")).toBeInTheDocument();
    expect(recordCookieConsentAction).toHaveBeenCalledWith({ analytics: true, marketing: true });
  });

  it("deve vir com as opções personalizadas desmarcadas", async () => {
    render(<CookieBanner />);
    await userEvent.click(screen.getByRole("button", { name: "Personalizar" }));
    expect(screen.getByRole("checkbox", { name: /Análise/ })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Anúncios/ })).not.toBeChecked();
  });
});
