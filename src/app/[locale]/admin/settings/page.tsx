import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { getSiteSettings } from "@/lib/settings";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { SettingsForm } from "@/components/admin/settings-form";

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
    title: messages["admin.settings"],
    path: "/admin/settings",
    noIndex: true,
  });
}

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/settings`);
  const [settings, csrf] = await Promise.all([getSiteSettings(), getCsrfToken()]);

  return (
    <>
      <AdminPageHeader
        title={messages["admin.settingsTitle"]}
        intro={messages["admin.settingsIntro"]}
      />
      <div className="card p-6">
        <SettingsForm locale={locale} csrf={csrf} messages={messages} settings={settings} />
      </div>
    </>
  );
}
