import { beforeEach, describe, expect, it } from "vitest";
import { isOwnImageUrl, validateUpload } from "./r2";

describe("SEG-19 upload de fotos", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_IMAGES_URL = "https://fotos.durvaveus.com.br";
  });
  it("deve aceitar só imagens dentro do limite", () => {
    expect(validateUpload("review", "image/jpeg", 1000)).toBeNull();
    expect(validateUpload("review", "image/svg+xml", 1000)).not.toBeNull();
    expect(validateUpload("review", "text/html", 1000)).not.toBeNull();
    expect(validateUpload("review", "image/png", 6 * 1024 * 1024)).not.toBeNull();
    expect(validateUpload("product", "image/png", 6 * 1024 * 1024)).toBeNull();
    expect(validateUpload("review", "image/png", 0)).not.toBeNull();
  });
  it("deve aceitar só URL do nosso bucket e do prefixo certo", () => {
    expect(isOwnImageUrl("https://fotos.durvaveus.com.br/avaliacoes/abc.jpg", "review")).toBe(true);
    expect(isOwnImageUrl("https://fotos.durvaveus.com.br/veus/abc.jpg", "review")).toBe(false);
    expect(isOwnImageUrl("https://mal.com/avaliacoes/abc.jpg", "review")).toBe(false);
    expect(isOwnImageUrl("https://fotos.durvaveus.com.br/avaliacoes/../x.jpg", "review")).toBe(false);
    expect(isOwnImageUrl("https://fotos.durvaveus.com.br.mal.com/avaliacoes/a.jpg", "review")).toBe(false);
  });
});
