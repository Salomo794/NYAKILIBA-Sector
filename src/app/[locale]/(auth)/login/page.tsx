import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getCsrfToken } from "@/lib/auth/csrf";
import { getSession } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/rbac";
import { LoginForm } from "@/components/forms/auth-forms";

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
    title: messages["auth.loginTitle"],
    description: messages["auth.loginIntro"],
    path: "/login",
  });
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { next } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);

  const session = await getSession();
  if (session) {
    redirect(isStaff(session.role) ? `/${locale}/admin` : `/${locale}/account`);
  }

  const csrf = await getCsrfToken();
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;

  return (
    <div>
      <h1 className="text-2xl font-black text-ink">{messages["auth.loginTitle"]}</h1>
      <p className="mt-2 text-sm text-slate-600">{messages["auth.loginIntro"]}</p>
      <div className="mt-6">
        <LoginForm locale={locale} csrf={csrf} messages={messages} next={safeNext} />
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        {messages["auth.noAccount"]}{" "}
        <Link href={`/${locale}/register`} className="link">
          {messages["auth.register"]}
        </Link>
      </p>
    </div>
  );
}
