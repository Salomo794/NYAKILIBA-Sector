import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/utils";
import { badgeClassForStatus } from "@/lib/status";
import { AdminPageHeader, AdminTableShell } from "@/components/admin/admin-page-header";
import { AdminSearchForm, AdminPagination } from "@/components/admin/admin-toolbar";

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
    title: messages["admin.messages"],
    path: "/admin/messages",
    noIndex: true,
  });
}

const PAGE_SIZE = 10;

export default async function AdminMessagesPage({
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
  await requireAdmin(locale, `/${locale}/admin/messages`);

  const query = q?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);
  const where = {
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
            { subject: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status && ["NEW", "READ", "ARCHIVED"].includes(status)
      ? { status: status as "NEW" | "READ" | "ARCHIVED" }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.message.count({ where }),
    prisma.message.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader title={messages["admin.messages"]} intro={messages["admin.messagesIntro"]} />

      <AdminTableShell
        search={
          <AdminSearchForm
            action={`/${locale}/admin/messages`}
            defaultValue={query}
            placeholder={messages["admin.tableSearchPlaceholder"]}
            label={messages["admin.tableSearch"]}
            filterName="status"
            filterValue={status}
            filterLabel={messages["admin.filterStatus"]}
            filterOptions={[
              { value: "", label: messages["admin.allItems"] },
              { value: "NEW", label: messages["status.NEW"] },
              { value: "READ", label: messages["status.READ"] },
              { value: "ARCHIVED", label: messages["status.ARCHIVED"] },
            ]}
          />
        }
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">{messages["admin.messageFrom"]}</th>
              <th className="px-4 py-3">{messages["common.title"]}</th>
              <th className="px-4 py-3">{messages["common.date"]}</th>
              <th className="px-4 py-3">{messages["common.status"]}</th>
              <th className="px-4 py-3 text-right">{messages["common.actions"]}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="px-4 py-3">
                  <p className="font-bold text-ink">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.email}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{item.subject || "(no subject)"}</p>
                  <p className="line-clamp-1 max-w-sm text-xs text-slate-500">{item.body}</p>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {formatDateTime(item.createdAt, locale)}
                </td>
                <td className="px-4 py-3">
                  <span className={badgeClassForStatus(item.status)}>
                    {messages[`status.${item.status}` as keyof typeof messages] ?? item.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/${locale}/admin/messages/${item.id}`} className="link">
                    {messages["common.view"]}
                  </Link>
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  {messages["admin.noRows"]}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </AdminTableShell>

      <AdminPagination
        basePath={`/${locale}/admin/messages`}
        page={page}
        pageCount={pageCount}
        params={{ q: query, status }}
        pageLabel={messages["common.page"]}
        ofLabel={messages["common.of"]}
      />
    </>
  );
}
