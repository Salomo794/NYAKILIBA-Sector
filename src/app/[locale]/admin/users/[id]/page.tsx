import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { UserEditForm } from "@/components/admin/user-form";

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
    title: messages["admin.editUser"],
    path: "/admin/users",
    noIndex: true,
  });
}

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/users/${id}`);
  const [item, csrf] = await Promise.all([
    prisma.user.findUnique({ where: { id } }),
    getCsrfToken(),
  ]);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader title={messages["admin.editUser"]} intro={messages["admin.usersIntro"]} />
      <div className="card p-6">
        <UserEditForm locale={locale} csrf={csrf} messages={messages} item={item} />
      </div>
    </>
  );
}
