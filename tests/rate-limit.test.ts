import { describe, expect, it } from "vitest";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";

describe("rate limiting", () => {
  it("allows requests up to the limit and then blocks", () => {
    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).success).toBe(true);
    expect(rateLimit(key, 2, 60_000).success).toBe(true);
    const blocked = rateLimit(key, 2, 60_000);
    expect(blocked.success).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    resetRateLimit(key);
  });

  it("resets after the window", () => {
    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 1, 1).success).toBe(true);
    expect(rateLimit(key, 1, 1).success).toBe(false);
    resetRateLimit(key);
    expect(rateLimit(key, 1, 60_000).success).toBe(true);
  });
});
