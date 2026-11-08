import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getCsrfToken } from "@/lib/auth/csrf";
import { ForgotPasswordForm } from "@/components/forms/auth-forms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return buildMetadata({
    locale,
    title: messages["auth.forgotTitle"],
    description: messages["auth.forgotIntro"],
    path: "/forgot-password",
  });
}

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const csrf = await getCsrfToken();

  return (
    <div>
      <h1 className="text-2xl font-black text-ink">{messages["auth.forgotTitle"]}</h1>
      <p className="mt-2 text-sm text-slate-600">{messages["auth.forgotIntro"]}</p>
      <div className="mt-6">
        <ForgotPasswordForm locale={locale} csrf={csrf} messages={messages} />
      </div>
    </div>
  );
}
