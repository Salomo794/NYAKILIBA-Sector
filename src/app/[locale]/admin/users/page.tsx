import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, AdminTableShell } from "@/components/admin/admin-page-header";
import { AdminSearchForm, AdminPagination } from "@/components/admin/admin-toolbar";
import { AdminDeleteForm } from "@/components/admin/admin-form";
import { getCsrfToken } from "@/lib/auth/csrf";
import { deleteUserAction } from "@/actions/admin";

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
    title: messages["admin.users"],
    path: "/admin/users",
    noIndex: true,
  });
}

const PAGE_SIZE = 12;
const roleLabels = {
  ADMIN: "admin.roleAdmin",
  STAFF: "admin.roleStaff",
  RESIDENT: "admin.roleResident",
} as const;

export default async function AdminUsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { q, page: rawPage } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/users`);

  const query = q?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);
  const where = query
    ? {
        OR: [
          { name: { contains: query, mode: "insensitive" as const } },
          { email: { contains: query, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [total, items, csrf] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    getCsrfToken(),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader
        title={messages["admin.users"]}
        intro={messages["admin.usersIntro"]}
        actionHref={`/${locale}/admin/users/new`}
        actionLabel={messages["admin.newUser"]}
      />

      <AdminTableShell
        search={
          <AdminSearchForm
            action={`/${locale}/admin/users`}
            defaultValue={query}
            placeholder={messages["admin.tableSearchPlaceholder"]}
            label={messages["admin.tableSearch"]}
          />
        }
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">{messages["admin.name"]}</th>
              <th className="px-4 py-3">{messages["auth.email"]}</th>
              <th className="px-4 py-3">{messages["admin.userRole"]}</th>
              <th className="px-4 py-3">{messages["common.status"]}</th>
              <th className="px-4 py-3">{messages["common.date"]}</th>
              <th className="px-4 py-3 text-right">{messages["common.actions"]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="px-4 py-3 font-bold text-ink">{item.name}</td>
                <td className="px-4 py-3 text-slate-600">{item.email}</td>
                <td className="px-4 py-3">
                  <span className="badge-slate">{messages[roleLabels[item.role]]}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={item.isActive ? "badge-green" : "badge-slate"}>
                    {item.isActive ? messages["admin.userActive"] : messages["admin.userInactive"]}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(item.createdAt, locale)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <Link href={`/${locale}/admin/users/${item.id}`} className="link">
                      {messages["common.edit"]}
                    </Link>
                    <AdminDeleteForm
                      action={deleteUserAction}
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
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  {messages["admin.noRows"]}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </AdminTableShell>

      <AdminPagination
        basePath={`/${locale}/admin/users`}
        page={page}
        pageCount={pageCount}
        params={{ q: query }}
        pageLabel={messages["common.page"]}
        ofLabel={messages["common.of"]}
      />
    </>
  );
}
