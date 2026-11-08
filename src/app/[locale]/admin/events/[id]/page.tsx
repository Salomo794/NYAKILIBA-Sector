import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EventForm } from "@/components/admin/event-form";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return buildMetadata({
    locale,
    title: messages["admin.editEvent"],
    path: "/admin/events",
    noIndex: true,
  });
}

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireStaff(locale, `/${locale}/admin/events/${id}`);
  const [item, csrf] = await Promise.all([
    prisma.event.findUnique({ where: { id } }),
    getCsrfToken(),
  ]);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader title={messages["admin.editEvent"]} intro={messages["admin.eventsIntro"]} />
      <div className="card p-6">
        <EventForm locale={locale} csrf={csrf} messages={messages} item={item} />
      </div>
    </>
  );
}
