import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { formatDate, localized } from "@/lib/utils";
import { AdminPageHeader, AdminTableShell } from "@/components/admin/admin-page-header";
import { AdminSearchForm, AdminPagination } from "@/components/admin/admin-toolbar";
import { AdminDeleteForm, AdminInlineAction } from "@/components/admin/admin-form";
import { deleteNewsAction, toggleNewsAction } from "@/actions/admin";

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
    title: messages["admin.news"],
    path: "/admin/news",
    noIndex: true,
  });
}

const PAGE_SIZE = 10;

export default async function AdminNewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { q, status, page: rawPage } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireStaff(locale, `/${locale}/admin/news`);
  const csrf = await getCsrfToken();

  const query = q?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);
  const where = {
    ...(query
      ? {
          OR: [
            { titleEn: { contains: query, mode: "insensitive" as const } },
            { titleRw: { contains: query, mode: "insensitive" as const } },
            { titleFr: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status === "published"
      ? { published: true }
      : status === "draft"
        ? { published: false }
        : {}),
  };

  const [total, items] = await Promise.all([
    prisma.news.count({ where }),
    prisma.news.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader
        title={messages["admin.news"]}
        intro={messages["admin.newsIntro"]}
        actionHref={`/${locale}/admin/news/new`}
        actionLabel={messages["admin.newNews"]}
      />

      <AdminTableShell
        search={
          <AdminSearchForm
            action={`/${locale}/admin/news`}
            defaultValue={query}
            placeholder={messages["admin.tableSearchPlaceholder"]}
            label={messages["admin.tableSearch"]}
            filterName="status"
            filterValue={status}
            filterLabel={messages["admin.filterStatus"]}
            filterOptions={[
              { value: "", label: messages["admin.allItems"] },
              { value: "published", label: messages["admin.publishedOnly"] },
              { value: "draft", label: messages["admin.draftOnly"] },
            ]}
          />
        }
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">{messages["common.title"]}</th>
              <th className="px-4 py-3">{messages["common.status"]}</th>
              <th className="px-4 py-3">{messages["common.date"]}</th>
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
                <td className="px-4 py-3">
                  <span className={item.published ? "badge-green" : "badge-slate"}>
                    {item.published ? messages["admin.published"] : messages["admin.draftState"]}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {formatDate(item.publishedAt ?? item.createdAt, locale)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <Link href={`/${locale}/admin/news/${item.id}`} className="link">
                      {messages["common.edit"]}
                    </Link>
                    <AdminInlineAction
                      action={toggleNewsAction}
                      hidden={{
                        csrf,
                        locale,
                        id: item.id,
                      }}
                      label={
                        item.published ? messages["admin.unpublish"] : messages["admin.publish"]
                      }
                    />
                    <AdminDeleteForm
                      action={deleteNewsAction}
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

      <AdminPagination
        basePath={`/${locale}/admin/news`}
        page={page}
        pageCount={pageCount}
        params={{ q: query, status }}
        pageLabel={messages["common.page"]}
        ofLabel={messages["common.of"]}
      />
    </>
  );
}
