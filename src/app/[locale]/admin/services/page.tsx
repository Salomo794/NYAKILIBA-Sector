import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { localized } from "@/lib/utils";
import { AdminPageHeader, AdminTableShell } from "@/components/admin/admin-page-header";
import { AdminDeleteForm } from "@/components/admin/admin-form";
import { deleteServiceAction } from "@/actions/admin";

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
    title: messages["admin.services"],
    path: "/admin/services",
    noIndex: true,
  });
}

export default async function AdminServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/services`);
  const [items, csrf] = await Promise.all([
    prisma.service.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    getCsrfToken(),
  ]);

  return (
    <>
      <AdminPageHeader
        title={messages["admin.services"]}
        intro={messages["admin.servicesIntro"]}
        actionHref={`/${locale}/admin/services/new`}
        actionLabel={messages["admin.newService"]}
      />

      <AdminTableShell>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">{messages["common.title"]}</th>
              <th className="px-4 py-3">{messages["admin.sortOrder"]}</th>
              <th className="px-4 py-3">{messages["common.status"]}</th>
              <th className="px-4 py-3 text-right">{messages["common.actions"]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-bold text-ink">{localized(item, "title", locale)}</p>
                  <p className="text-xs text-slate-400">/{item.slug}</p>
                </td>
                <td className="px-4 py-3 text-slate-500">{item.sortOrder}</td>
                <td className="px-4 py-3">
                  <span className={item.published ? "badge-green" : "badge-slate"}>
                    {item.published ? messages["admin.published"] : messages["admin.draftState"]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <Link href={`/${locale}/admin/services/${item.id}`} className="link">
                      {messages["common.edit"]}
                    </Link>
                    <AdminDeleteForm
                      action={deleteServiceAction}
                      hidden={{ csrf, locale, id: item.id }}
                      label={messages["common.delete"]}
                      confirmText={messages["common.confirmDelete"]}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  {messages["admin.noRows"]}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </AdminTableShell>
    </>
  );
}
