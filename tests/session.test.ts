import { beforeAll, describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "@/lib/auth/token";

beforeAll(() => {
  process.env.AUTH_SECRET = "test-secret-that-is-at-least-32-characters-long";
});

describe("session tokens", () => {
  it("signs and verifies a session", async () => {
    const token = await signSessionToken({
      sub: "user-1",
      role: "ADMIN",
      email: "admin@example.org",
      name: "Admin",
    });
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe("user-1");
    expect(payload?.role).toBe("ADMIN");
  });

  it("rejects tampered tokens", async () => {
    const token = await signSessionToken({
      sub: "user-1",
      role: "RESIDENT",
      email: "resident@example.org",
      name: "Resident",
    });
    const tampered = `${token.slice(0, -2)}xx`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("rejects garbage tokens", async () => {
    expect(await verifySessionToken("not-a-token")).toBeNull();
  });
});
