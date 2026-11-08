import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { formatDateTime, localized } from "@/lib/utils";
import { badgeClassForStatus } from "@/lib/status";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminForm } from "@/components/admin/admin-form";
import { updateRequestAction } from "@/actions/admin";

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
    title: messages["admin.requests"],
    path: "/admin/requests",
    noIndex: true,
  });
}

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/requests/${id}`);
  const [item, csrf] = await Promise.all([
    prisma.serviceRequest.findUnique({ where: { id }, include: { service: true } }),
    getCsrfToken(),
  ]);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader
        title={`${messages["admin.requestCode"]}: ${item.trackingCode}`}
        intro={`${messages["account.submittedAt"]}: ${formatDateTime(item.createdAt, locale)}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <article className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={badgeClassForStatus(item.status)}>
              {messages[`status.${item.status}` as keyof typeof messages] ?? item.status}
            </span>
            <p className="text-xs text-slate-500">
              {messages["admin.lastUpdated"]}: {formatDateTime(item.updatedAt, locale)}
            </p>
          </div>

          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-slate-500">{messages["contact.name"]}</dt>
              <dd className="mt-0.5 text-ink">{item.name}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">{messages["contact.email"]}</dt>
              <dd className="mt-0.5">
                <a href={`mailto:${item.email}`} className="link">
                  {item.email}
                </a>
              </dd>
            </div>
            {item.phone ? (
              <div>
                <dt className="font-semibold text-slate-500">{messages["contact.phone"]}</dt>
                <dd className="mt-0.5">
                  <a href={`tel:${item.phone.replace(/\s+/g, "")}`} className="link">
                    {item.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="font-semibold text-slate-500">{messages["admin.serviceType"]}</dt>
              <dd className="mt-0.5 text-ink">
                {item.service ? localized(item.service, "title", locale) : messages["common.none"]}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              {messages["account.details"]}
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {item.details}
            </p>
          </div>
        </article>

        <aside className="space-y-4">
          <div className="card p-5">
            <AdminForm
              action={updateRequestAction}
              submitLabel={messages["admin.updateStatus"]}
              className="space-y-3"
            >
              <input type="hidden" name="csrf" value={csrf} />
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={item.id} />
              <div>
                <label htmlFor="request-status" className="label">
                  {messages["admin.requestStatus"]}
                </label>
                <select
                  id="request-status"
                  name="status"
                  defaultValue={item.status}
                  className="select"
                >
                  <option value="RECEIVED">{messages["status.RECEIVED"]}</option>
                  <option value="IN_PROGRESS">{messages["status.IN_PROGRESS"]}</option>
                  <option value="DONE">{messages["status.DONE"]}</option>
                </select>
              </div>
              <div>
                <label htmlFor="request-note" className="label">
                  {messages["admin.adminNote"]}
                </label>
                <textarea
                  id="request-note"
                  name="adminNote"
                  rows={4}
                  defaultValue={item.adminNote ?? ""}
                  placeholder={messages["admin.optionalNote"]}
                  className="textarea"
                />
              </div>
            </AdminForm>
          </div>
          <div className="card p-5 text-sm">
            <Link href={`/${locale}/admin/requests`} className="link">
              ← {messages["common.back"]}
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
