import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { ChangePasswordForm } from "@/components/forms/change-password-form";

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
    title: messages["auth.changePasswordTitle"],
    description: messages["auth.mustChangePasswordIntro"],
    path: "/account/password",
  });
}

export default async function ChangePasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const user = await requireUser(locale, `/${locale}/account/password`);
  const csrf = await getCsrfToken();

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { mustChangePassword: true },
  });

  return (
    <section className="section">
      <div className="container-page max-w-xl">
        <p className="eyebrow">{messages["nav.account"]}</p>
        <h1 className="mt-2 text-3xl font-black text-ink">{messages["auth.changePasswordTitle"]}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {record?.mustChangePassword
            ? messages["auth.mustChangePasswordIntro"]
            : messages["auth.resetIntro"]}
        </p>

        <div className="mt-6">
          <ChangePasswordForm
            locale={locale}
            csrf={csrf}
            messages={messages}
            mustChange={record?.mustChangePassword ?? false}
          />
        </div>
      </div>
    </section>
  );
}
