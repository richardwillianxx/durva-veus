import { describe, expect, it } from "vitest";
import { decideMode } from "./mode";

const base = { reducedMotion: false, webgl: true, width: 1280, coarsePointer: false };

describe("Landing — modos", () => {
  it("deve ser static quando reducedMotion é true, mesmo com WebGL e tela grande", () => {
    expect(decideMode({ ...base, reducedMotion: true, width: 1440 })).toBe("static");
  });
  it("deve ser static quando não há WebGL", () => {
    expect(decideMode({ ...base, webgl: false })).toBe("static");
  });
  it("deve ser mobile quando a tela é estreita ou o ponteiro é toque", () => {
    expect(decideMode({ ...base, width: 390 })).toBe("mobile");
    expect(decideMode({ ...base, coarsePointer: true })).toBe("mobile");
  });
  it("deve ser full em 1280 px com mouse e WebGL", () => {
    expect(decideMode(base)).toBe("full");
  });
});
