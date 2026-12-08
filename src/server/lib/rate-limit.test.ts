import { beforeEach, describe, expect, it } from "vitest";
import { rateLimit, resetRateLimits } from "./rate-limit";

describe("SEG-11 limite de requisições", () => {
  beforeEach(resetRateLimits);
  it("deve bloquear quando passa do máximo na janela e liberar depois", () => {
    const t = 1_000_000;
    expect(rateLimit("ip", 2, 1000, t)).toBe(true);
    expect(rateLimit("ip", 2, 1000, t + 1)).toBe(true);
    expect(rateLimit("ip", 2, 1000, t + 2)).toBe(false);
    expect(rateLimit("outro", 2, 1000, t + 2)).toBe(true);
    expect(rateLimit("ip", 2, 1000, t + 1001)).toBe(true);
  });
});
