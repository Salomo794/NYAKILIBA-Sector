import { describe, expect, it } from "vitest";
import {
  changeOwnEmail,
  changeOwnName,
  changeOwnPassword,
  confirmEmailChange,
  createEmailChangeTokenValue,
  hashEmailChangeToken,
  type AccountMailer,
  type AccountRepo,
  type AccountUserRecord,
  type AuditEntry,
  type EmailChangeTokenRecord,
} from "@/lib/account";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

const OLD_PASSWORD = "OldPass12345";
const NEW_PASSWORD = "FreshPass67890";

function mustUser(users: Map<string, AccountUserRecord>, id: string): AccountUserRecord {
  const user = users.get(id);
  if (!user) throw new Error(`test user ${id} not found`);
  return user;
}

function makeMailer(configured: boolean) {
  const confirmations: Array<{ to: string; token: string; currentEmail: string }> = [];
  const notices: Array<{ to: string; newEmail: string }> = [];
  const mailer: AccountMailer = {
    configured: () => configured,
    async sendEmailChangeConfirmation(input) {
      confirmations.push(input);
    },
    async sendEmailChangedNotice(input) {
      notices.push(input);
    },
  };
  return { mailer, confirmations, notices };
}

async function setup() {
  const passwordHash = await hashPassword(OLD_PASSWORD);
  const users = new Map<string, AccountUserRecord>([
    [
      "user-a",
      {
        id: "user-a",
        email: "a@example.com",
        name: "User A",
        passwordHash,
        isActive: true,
        mustChangePassword: true,
        sessionVersion: 1,
      },
    ],
    [
      "user-b",
      {
        id: "user-b",
        email: "b@example.com",
        name: "User B",
        passwordHash,
        isActive: true,
        mustChangePassword: false,
        sessionVersion: 1,
      },
    ],
    [
      "user-inactive",
      {
        id: "user-inactive",
        email: "inactive@example.com",
        name: "Inactive",
        passwordHash,
        isActive: false,
        mustChangePassword: false,
        sessionVersion: 1,
      },
    ],
  ]);
  const audits: AuditEntry[] = [];
  const tokens: Array<EmailChangeTokenRecord & { tokenHash: string }> = [];
  const usedTokenIds: string[] = [];
  let tokenSeq = 0;

  const repo: AccountRepo = {
    async findUserById(id) {
      const user = users.get(id);
      return user ? { ...user } : null;
    },
    async findUserByEmail(email) {
      const user = [...users.values()].find((candidate) => candidate.email === email);
      return user ? { ...user } : null;
    },
    async updateName(id, name) {
      mustUser(users, id).name = name;
    },
    async updateEmail(id, email) {
      mustUser(users, id).email = email;
    },
    async updatePassword(id, data) {
      const user = mustUser(users, id);
      user.passwordHash = data.passwordHash;
      user.sessionVersion = data.sessionVersion;
      user.mustChangePassword = false;
    },
    async recordAudit(entry) {
      audits.push(entry);
    },
    async createEmailChangeToken(input) {
      tokenSeq += 1;
      tokens.push({ id: `token-${tokenSeq}`, usedAt: null, ...input });
    },
    async deleteEmailChangeTokens(userId) {
      for (let i = tokens.length - 1; i >= 0; i -= 1) {
        if (tokens[i]?.userId === userId) tokens.splice(i, 1);
      }
    },
    async findEmailChangeToken(tokenHash) {
      const record = tokens.find((token) => token.tokenHash === tokenHash);
      return record ? { ...record } : null;
    },
    async markEmailChangeTokenUsed(id) {
      const record = tokens.find((token) => token.id === id);
      if (record) record.usedAt = new Date();
      usedTokenIds.push(id);
    },
  };

  return { repo, users, audits, tokens, usedTokenIds };
}

describe("display name", () => {
  it("updates the name and records an audit entry", async () => {
    const { repo, users, audits } = await setup();
    const result = await changeOwnName(repo, "user-a", { name: "David San" });

    expect(result).toEqual({ ok: true, value: { name: "David San" } });
    expect(mustUser(users, "user-a").name).toBe("David San");
    expect(audits).toEqual([
      { actorId: "user-a", actorEmail: "a@example.com", action: "account.name_changed" },
    ]);
  });

  it("rejects names shorter than 2 or longer than 60 characters", async () => {
    const { repo, users, audits } = await setup();
    const short = await changeOwnName(repo, "user-a", { name: "A" });
    const long = await changeOwnName(repo, "user-a", { name: "x".repeat(61) });

    expect(short).toEqual({ ok: false, code: "invalidName", field: "name" });
    expect(long).toEqual({ ok: false, code: "invalidName", field: "name" });
    expect(mustUser(users, "user-a").name).toBe("User A");
    expect(audits).toHaveLength(0);
  });

  it("cannot change another user's name through a forged form field", async () => {
    const { repo, users } = await setup();
    const result = await changeOwnName(repo, "user-a", { userId: "user-b", name: "Renamed" });

    expect(result.ok).toBe(true);
    expect(mustUser(users, "user-a").name).toBe("Renamed");
    expect(mustUser(users, "user-b").name).toBe("User B");
  });
});

describe("password", () => {
  it("rejects a wrong current password", async () => {
    const { repo, users, audits } = await setup();
    const before = mustUser(users, "user-a").passwordHash;

    const result = await changeOwnPassword(repo, "user-a", {
      currentPassword: "WrongPass12345",
      password: NEW_PASSWORD,
      confirmPassword: NEW_PASSWORD,
    });

    expect(result).toEqual({ ok: false, code: "wrongPassword", field: "currentPassword" });
    expect(mustUser(users, "user-a").passwordHash).toBe(before);
    expect(mustUser(users, "user-a").sessionVersion).toBe(1);
    expect(audits).toHaveLength(0);
  });

  it("rejects a weak password and leaves the hash untouched", async () => {
    const { repo, users } = await setup();
    const before = mustUser(users, "user-a").passwordHash;

    const short = await changeOwnPassword(repo, "user-a", {
      currentPassword: OLD_PASSWORD,
      password: "Abc12",
      confirmPassword: "Abc12",
    });
    const lettersOnly = await changeOwnPassword(repo, "user-a", {
      currentPassword: OLD_PASSWORD,
      password: "onlyletterspassword",
      confirmPassword: "onlyletterspassword",
    });
    const digitsOnly = await changeOwnPassword(repo, "user-a", {
      currentPassword: OLD_PASSWORD,
      password: "1234567890123",
      confirmPassword: "1234567890123",
    });

    expect(short).toEqual({ ok: false, code: "invalidPassword", field: "password" });
    expect(lettersOnly).toEqual({ ok: false, code: "invalidPassword", field: "password" });
    expect(digitsOnly).toEqual({ ok: false, code: "invalidPassword", field: "password" });
    expect(mustUser(users, "user-a").passwordHash).toBe(before);
  });

  it("rejects a mismatched confirmation", async () => {
    const { repo, users } = await setup();
    const result = await changeOwnPassword(repo, "user-a", {
      currentPassword: OLD_PASSWORD,
      password: NEW_PASSWORD,
      confirmPassword: "FreshPass67891",
    });

    expect(result).toEqual({ ok: false, code: "passwordMismatch", field: "confirmPassword" });
    expect(mustUser(users, "user-a").sessionVersion).toBe(1);
  });

  it("rejects reusing the current password", async () => {
    const { repo, users } = await setup();
    const result = await changeOwnPassword(repo, "user-a", {
      currentPassword: OLD_PASSWORD,
      password: OLD_PASSWORD,
      confirmPassword: OLD_PASSWORD,
    });

    expect(result).toEqual({ ok: false, code: "passwordUnchanged", field: "password" });
    expect(mustUser(users, "user-a").sessionVersion).toBe(1);
  });

  it("changes the password, clears the must-change flag and ends other sessions", async () => {
    const { repo, users, audits } = await setup();
    const oldCookieVersion = 1;
    const result = await changeOwnPassword(repo, "user-a", {
      currentPassword: OLD_PASSWORD,
      password: NEW_PASSWORD,
      confirmPassword: NEW_PASSWORD,
    });

    expect(result.ok).toBe(true);
    const user = mustUser(users, "user-a");
    expect(await verifyPassword(NEW_PASSWORD, user.passwordHash)).toBe(true);
    expect(await verifyPassword(OLD_PASSWORD, user.passwordHash)).toBe(false);
    expect(user.mustChangePassword).toBe(false);
    // The old cookie version no longer matches, so every other session is rejected.
    expect(user.sessionVersion).toBe(2);
    expect(oldCookieVersion === user.sessionVersion).toBe(false);
    if (result.ok) {
      expect(result.value.sessionVersion).toBe(2);
      expect(result.value.user.mustChangePassword).toBe(false);
    }
    expect(audits.some((entry) => entry.action === "account.password_changed")).toBe(true);
    // No secret value may appear in the audit log.
    expect(JSON.stringify(audits)).not.toContain(NEW_PASSWORD);
    expect(JSON.stringify(audits)).not.toContain(OLD_PASSWORD);
  });

  it("cannot change another user's password through a forged form field", async () => {
    const { repo, users } = await setup();
    const result = await changeOwnPassword(repo, "user-a", {
      userId: "user-b",
      currentPassword: OLD_PASSWORD,
      password: NEW_PASSWORD,
      confirmPassword: NEW_PASSWORD,
    });

    expect(result.ok).toBe(true);
    expect(mustUser(users, "user-a").sessionVersion).toBe(2);
    expect(mustUser(users, "user-b").sessionVersion).toBe(1);
    expect(await verifyPassword(OLD_PASSWORD, mustUser(users, "user-b").passwordHash)).toBe(true);
  });

  it("refuses inactive accounts", async () => {
    const { repo } = await setup();
    const result = await changeOwnPassword(repo, "user-inactive", {
      currentPassword: OLD_PASSWORD,
      password: NEW_PASSWORD,
      confirmPassword: NEW_PASSWORD,
    });
    expect(result).toEqual({ ok: false, code: "accountUnavailable" });
  });
});

describe("login email", () => {
  it("rejects a wrong current password", async () => {
    const { repo, users, audits } = await setup();
    const { mailer } = makeMailer(false);

    const result = await changeOwnEmail(repo, mailer, "user-a", {
      email: "new@example.com",
      currentPassword: "WrongPass12345",
    });

    expect(result).toEqual({ ok: false, code: "wrongPassword", field: "currentPassword" });
    expect(mustUser(users, "user-a").email).toBe("a@example.com");
    expect(audits).toHaveLength(0);
  });

  it("rejects a duplicate email with a clear emailTaken error", async () => {
    const { repo, users, audits } = await setup();
    const { mailer, notices } = makeMailer(false);

    const result = await changeOwnEmail(repo, mailer, "user-a", {
      email: "b@example.com",
      currentPassword: OLD_PASSWORD,
    });

    expect(result).toEqual({ ok: false, code: "emailTaken", field: "email" });
    expect(mustUser(users, "user-a").email).toBe("a@example.com");
    expect(mustUser(users, "user-b").email).toBe("b@example.com");
    expect(notices).toHaveLength(0);
    expect(audits).toHaveLength(0);
  });

  it("rejects an invalid or unchanged email", async () => {
    const { repo } = await setup();
    const { mailer } = makeMailer(false);

    const invalid = await changeOwnEmail(repo, mailer, "user-a", {
      email: "not-an-email",
      currentPassword: OLD_PASSWORD,
    });
    const unchanged = await changeOwnEmail(repo, mailer, "user-a", {
      email: "a@example.com",
      currentPassword: OLD_PASSWORD,
    });

    expect(invalid).toEqual({ ok: false, code: "invalidEmail", field: "email" });
    expect(unchanged).toEqual({ ok: false, code: "emailUnchanged", field: "email" });
  });

  it("switches immediately when email sending is not configured and notifies the old address", async () => {
    const { repo, users, audits } = await setup();
    const { mailer, notices, confirmations } = makeMailer(false);

    const result = await changeOwnEmail(repo, mailer, "user-a", {
      email: "new@example.com",
      currentPassword: OLD_PASSWORD,
    });

    expect(result).toEqual({ ok: true, value: { status: "changed", email: "new@example.com" } });
    expect(mustUser(users, "user-a").email).toBe("new@example.com");
    expect(mustUser(users, "user-b").email).toBe("b@example.com");
    expect(notices).toEqual([{ to: "a@example.com", newEmail: "new@example.com" }]);
    expect(confirmations).toHaveLength(0);
    expect(audits).toEqual([
      {
        actorId: "user-a",
        actorEmail: "a@example.com",
        action: "account.email_changed",
        detail: "old=a@example.com new=new@example.com",
      },
    ]);
  });

  it("keeps the old email until the new address is confirmed when email sending is configured", async () => {
    const { repo, users, audits, tokens, usedTokenIds } = await setup();
    const { mailer, confirmations, notices } = makeMailer(true);

    const requested = await changeOwnEmail(repo, mailer, "user-a", {
      email: "new@example.com",
      currentPassword: OLD_PASSWORD,
    });

    expect(requested).toEqual({
      ok: true,
      value: { status: "pending", email: "new@example.com" },
    });
    expect(mustUser(users, "user-a").email).toBe("a@example.com");
    expect(confirmations).toHaveLength(1);
    expect(confirmations[0]?.to).toBe("new@example.com");
    expect(confirmations[0]?.currentEmail).toBe("a@example.com");
    expect(notices).toHaveLength(0);
    expect(tokens).toHaveLength(1);
    expect(audits.some((entry) => entry.action === "account.email_change_requested")).toBe(true);

    const token = confirmations[0]?.token ?? "";
    expect(token.length).toBeGreaterThanOrEqual(32);
    expect(tokens[0]?.tokenHash).toBe(hashEmailChangeToken(token));
    // The raw token is stored only as a hash.
    expect(tokens[0]?.tokenHash).not.toBe(token);

    const confirmed = await confirmEmailChange(repo, mailer, token);
    expect(confirmed).toEqual({
      ok: true,
      value: { userId: "user-a", email: "new@example.com", previousEmail: "a@example.com" },
    });
    expect(mustUser(users, "user-a").email).toBe("new@example.com");
    expect(notices).toEqual([{ to: "a@example.com", newEmail: "new@example.com" }]);
    expect(usedTokenIds).toHaveLength(1);
    expect(tokens).toHaveLength(0);
    expect(audits.some((entry) => entry.action === "account.email_changed")).toBe(true);

    // The same link cannot be used twice.
    const reused = await confirmEmailChange(repo, mailer, token);
    expect(reused).toEqual({ ok: false, code: "invalidToken" });
  });

  it("rejects an invalid or expired confirmation token", async () => {
    const { repo } = await setup();
    const { mailer, confirmations } = makeMailer(true);

    const bogus = await confirmEmailChange(repo, mailer, "short");
    expect(bogus).toEqual({ ok: false, code: "invalidToken" });

    await changeOwnEmail(repo, mailer, "user-a", {
      email: "new@example.com",
      currentPassword: OLD_PASSWORD,
    });
    const token = confirmations[0]?.token ?? "";
    const expired = await confirmEmailChange(repo, mailer, token, {
      now: new Date(Date.now() + 2 * 60 * 60 * 1000),
    });
    expect(expired).toEqual({ ok: false, code: "invalidToken" });
  });

  it("cannot change another user's email through a forged form field", async () => {
    const { repo, users } = await setup();
    const { mailer } = makeMailer(false);

    const result = await changeOwnEmail(repo, mailer, "user-a", {
      userId: "user-b",
      email: "changed@example.com",
      currentPassword: OLD_PASSWORD,
    });

    expect(result.ok).toBe(true);
    expect(mustUser(users, "user-a").email).toBe("changed@example.com");
    expect(mustUser(users, "user-b").email).toBe("b@example.com");
  });
});

describe("email change token value", () => {
  it("creates a random token that never repeats and hashes deterministically", () => {
    const first = createEmailChangeTokenValue();
    const second = createEmailChangeTokenValue();
    expect(first).not.toBe(second);
    expect(first).toMatch(/^[0-9a-f]{64}$/);
    expect(hashEmailChangeToken(first)).toBe(hashEmailChangeToken(first));
  });
});
