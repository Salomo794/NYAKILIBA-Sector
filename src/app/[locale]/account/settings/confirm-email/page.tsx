import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getCsrfToken } from "@/lib/auth/csrf";
import { ConfirmEmailForm } from "@/components/forms/account-settings-forms";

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
    title: messages["account.confirmEmailHeading"],
    description: messages["account.confirmEmailIntro"],
    path: "/account/settings/confirm-email",
    noIndex: true,
  });
}

export default async function ConfirmEmailPage({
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
    <section className="section">
      <div className="container-page max-w-xl">
        <div className="card p-6">
          <h1 className="text-2xl font-black text-ink">
            {messages["account.confirmEmailHeading"]}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{messages["account.confirmEmailIntro"]}</p>
          <div className="mt-5">
            <ConfirmEmailForm
              locale={locale}
              csrf={csrf}
              messages={messages}
              token={token ?? ""}
            />
          </div>
          <p className="mt-5 text-sm">
            <Link href={`/${locale}/account/settings`} className="link">
              {messages["account.back"]}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
