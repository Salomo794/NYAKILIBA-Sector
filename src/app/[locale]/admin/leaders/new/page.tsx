import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { LeaderForm } from "@/components/admin/leader-form";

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
    title: messages["admin.newLeader"],
    path: "/admin/leaders/new",
    noIndex: true,
  });
}

export default async function NewLeaderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/leaders/new`);
  const csrf = await getCsrfToken();

  return (
    <>
      <AdminPageHeader title={messages["admin.newLeader"]} intro={messages["admin.leadersIntro"]} />
      <div className="card p-6">
        <LeaderForm locale={locale} csrf={csrf} messages={messages} />
      </div>
    </>
  );
}
