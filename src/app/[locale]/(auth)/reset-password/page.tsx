import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getCsrfToken } from "@/lib/auth/csrf";
import { ResetPasswordForm } from "@/components/forms/auth-forms";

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
    title: messages["auth.resetTitle"],
    description: messages["auth.resetIntro"],
    path: "/reset-password",
  });
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { token } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const csrf = await getCsrfToken();

  return (
    <div>
      <h1 className="text-2xl font-black text-ink">{messages["auth.resetTitle"]}</h1>
      <p className="mt-2 text-sm text-slate-600">{messages["auth.resetIntro"]}</p>
      <div className="mt-6">
        {token ? (
          <ResetPasswordForm locale={locale} csrf={csrf} messages={messages} token={token} />
        ) : (
          <div className="card p-6">
            <p role="alert" className="text-sm font-semibold text-red-800">
              {messages["auth.resetInvalid"]}
            </p>
            <Link href={`/${locale}/forgot-password`} className="link mt-4 inline-block text-sm">
              {messages["auth.sendReset"]}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
