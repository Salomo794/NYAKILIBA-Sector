import nodemailer from "nodemailer";
import { getAbsoluteUrl } from "@/lib/base-url";

type MailOptions = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

export async function sendMail(options: MailOptions): Promise<void> {
  if (!smtpConfigured()) {
    console.info(`[mail] SMTP not configured. Message for ${options.to}: ${options.subject}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT ?? 587) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });
  } catch (error) {
    console.error("[mail] Failed to send email", error);
  }
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const link = await getAbsoluteUrl(`/rw/reset-password?token=${encodeURIComponent(token)}`);
  await sendMail({
    to: email,
    subject: "Nyakiliba Sector - Reset your password",
    text: `Use this link to reset your password. It expires in 1 hour.\n\n${link}\n\nIf you did not request this, you can ignore this email.`,
  });
}

export async function sendRequestStatusEmail(
  email: string,
  trackingCode: string,
  status: string,
): Promise<void> {
  await sendMail({
    to: email,
    subject: `Nyakiliba Sector - Request ${trackingCode} updated`,
    text: `The status of your service request ${trackingCode} is now: ${status}.\n\nYou can track it on the website.`,
  });
}
