import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { requireStaff } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { NewsForm } from "@/components/admin/news-form";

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
    title: messages["admin.newNews"],
    path: "/admin/news/new",
    noIndex: true,
  });
}

export default async function NewNewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireStaff(locale, `/${locale}/admin/news/new`);
  const csrf = await getCsrfToken();

  return (
    <>
      <AdminPageHeader title={messages["admin.newNews"]} intro={messages["admin.newsIntro"]} />
      <div className="card p-6">
        <NewsForm locale={locale} csrf={csrf} messages={messages} />
      </div>
    </>
  );
}
