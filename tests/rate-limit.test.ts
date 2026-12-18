import { afterEach, describe, expect, it, vi } from "vitest";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";

describe("rate limiting", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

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
    // Control the clock so the 1 ms window cannot expire between two calls
    // while the test is running.
    let now = Date.now();
    vi.spyOn(Date, "now").mockImplementation(() => now);

    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 1, 1).success).toBe(true);
    expect(rateLimit(key, 1, 1).success).toBe(false);
    now += 2;
    expect(rateLimit(key, 1, 60_000).success).toBe(true);
    resetRateLimit(key);
    expect(rateLimit(key, 1, 60_000).success).toBe(true);
  });
});
