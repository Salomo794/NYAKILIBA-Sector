import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("hashes and verifies a password", async () => {
    const hash = await hashPassword("CorrectHorseBattery1");
    expect(hash).not.toBe("CorrectHorseBattery1");
    expect(await verifyPassword("CorrectHorseBattery1", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("CorrectHorseBattery1");
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });
});
