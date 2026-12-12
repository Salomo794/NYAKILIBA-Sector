import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/email";
import { getAbsoluteUrl } from "@/lib/base-url";
import { recordAudit } from "@/lib/audit";
import type { AccountMailer, AccountRepo, AccountUserRecord } from "@/lib/account";

const userSelect = {
  id: true,
  email: true,
  name: true,
  passwordHash: true,
  isActive: true,
  mustChangePassword: true,
  sessionVersion: true,
} as const;

function mailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

export const accountRepo: AccountRepo = {
  async findUserById(id: string): Promise<AccountUserRecord | null> {
    return prisma.user.findUnique({ where: { id }, select: userSelect });
  },

  async findUserByEmail(email: string): Promise<AccountUserRecord | null> {
    return prisma.user.findUnique({ where: { email }, select: userSelect });
  },

  async updateName(id: string, name: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { name } });
  },

  async updateEmail(id: string, email: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { email, emailVerifiedAt: new Date() },
    });
  },

  async updatePassword(
    id: string,
    data: { passwordHash: string; sessionVersion: number },
  ): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: {
        passwordHash: data.passwordHash,
        sessionVersion: data.sessionVersion,
        mustChangePassword: false,
      },
    });
  },

  async recordAudit(entry) {
    await recordAudit(entry);
  },

  async createEmailChangeToken(input): Promise<void> {
    await prisma.emailChangeToken.create({ data: input });
  },

  async deleteEmailChangeTokens(userId: string): Promise<void> {
    await prisma.emailChangeToken.deleteMany({ where: { userId } });
  },

  async findEmailChangeToken(tokenHash: string) {
    return prisma.emailChangeToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, newEmail: true, expiresAt: true, usedAt: true },
    });
  },

  async markEmailChangeTokenUsed(id: string): Promise<void> {
    await prisma.emailChangeToken.update({ where: { id }, data: { usedAt: new Date() } });
  },
};

export const accountMailer: AccountMailer = {
  configured: mailConfigured,

  async sendEmailChangeConfirmation({ to, token, currentEmail }): Promise<void> {
    const link = await getAbsoluteUrl(
      `/rw/account/settings/confirm-email?token=${encodeURIComponent(token)}`,
    );
    await sendMail({
      to,
      subject: "Nyakiliba Sector - Confirm your new email address",
      text: [
        `You asked to use this address (${to}) to log in to the Nyakiliba Sector website.`,
        `The account is currently ${currentEmail}.`,
        "",
        "Open this link within 1 hour to confirm the change:",
        link,
        "",
        "If you did not request this, ignore this email and your login email stays the same.",
      ].join("\n"),
    });
  },

  async sendEmailChangedNotice({ to, newEmail }): Promise<void> {
    await sendMail({
      to,
      subject: "Nyakiliba Sector - Your login email was changed",
      text: [
        `The login email for your Nyakiliba Sector account was changed to ${newEmail}.`,
        "",
        "If you did not make this change, contact the sector office immediately.",
      ].join("\n"),
    });
  },
};
