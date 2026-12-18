import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { accountMailer } from "@/lib/account-repo";
import {
  AccountEmailForm,
  AccountNameForm,
  AccountPasswordForm,
} from "@/components/forms/account-settings-forms";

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
    title: messages["account.settings"],
    description: messages["account.settingsIntro"],
    path: "/account/settings",
    noIndex: true,
  });
}

export default async function AccountSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const user = await requireUser(locale, `/${locale}/account/settings`);
  const csrf = await getCsrfToken();
  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { mustChangePassword: true },
  });

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{messages["nav.account"]}</p>
            <h1 className="mt-2 text-3xl font-black text-ink">{messages["account.settings"]}</h1>
            <p className="mt-2 text-sm text-slate-600">{messages["account.settingsIntro"]}</p>
            <p className="mt-1 text-sm font-semibold text-ink">{user.email}</p>
          </div>
          <Link href={`/${locale}/account`} className="btn-outline">
            {messages["account.back"]}
          </Link>
        </div>

        {record?.mustChangePassword ? (
          <p
            role="status"
            className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800"
          >
            {messages["account.mustChangeNotice"]}
          </p>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section id="name" className="card p-6">
            <h2 className="text-lg font-black text-ink">{messages["account.profile"]}</h2>
            <p className="mt-1 text-sm text-slate-600">{messages["account.displayNameHelp"]}</p>
            <div className="mt-5">
              <AccountNameForm
                locale={locale}
                csrf={csrf}
                messages={messages}
                defaultName={user.name}
              />
            </div>
          </section>

          <section id="email" className="card p-6">
            <h2 className="text-lg font-black text-ink">{messages["account.loginEmail"]}</h2>
            <p className="mt-1 text-sm text-slate-600">{messages["account.loginEmailHelp"]}</p>
            <div className="mt-5">
              <AccountEmailForm
                locale={locale}
                csrf={csrf}
                messages={messages}
                defaultEmail={user.email}
                needsConfirmation={accountMailer.configured()}
              />
            </div>
          </section>

          <section id="password" className="card p-6 lg:col-span-2">
            <h2 className="text-lg font-black text-ink">{messages["account.passwordSection"]}</h2>
            <p className="mt-1 text-sm text-slate-600">
              {messages["account.changePasswordHelp"]}
            </p>
            <div className="mt-5 max-w-xl">
              <AccountPasswordForm locale={locale} csrf={csrf} messages={messages} />
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
