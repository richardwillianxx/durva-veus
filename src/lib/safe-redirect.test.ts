import { describe, expect, it } from "vitest";
import { safeReturnTo } from "./safe-redirect";

describe("redirecionamento após login", () => {
  it("deve aceitar caminho interno e recusar externo", () => {
    expect(safeReturnTo("/admin")).toBe("/admin");
    expect(safeReturnTo("https://mal.com")).toBe("/conta");
    expect(safeReturnTo("//mal.com")).toBe("/conta");
    expect(safeReturnTo("/\\mal.com")).toBe("/conta");
    expect(safeReturnTo(null)).toBe("/conta");
  });
});
