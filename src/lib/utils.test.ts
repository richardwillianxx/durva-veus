import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("deve resolver conflito de classes quando a mesma propriedade aparece duas vezes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
  it("deve ignorar valores falsos quando há condicionais", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });
});
