import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { formatDateTime } from "@/lib/utils";
import { badgeClassForStatus } from "@/lib/status";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminForm, AdminDeleteForm } from "@/components/admin/admin-form";
import { deleteMessageAction, updateMessageStatusAction } from "@/actions/admin";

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
    title: messages["admin.messages"],
    path: "/admin/messages",
    noIndex: true,
  });
}

export default async function AdminMessageDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  await requireAdmin(locale, `/${locale}/admin/messages/${id}`);
  const [item, csrf] = await Promise.all([
    prisma.message.findUnique({ where: { id } }),
    getCsrfToken(),
  ]);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader
        title={item.subject || messages["admin.messages"]}
        intro={`${messages["admin.messageFrom"]}: ${item.name} <${item.email}>`}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <article className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={badgeClassForStatus(item.status)}>
              {messages[`status.${item.status}` as keyof typeof messages] ?? item.status}
            </span>
            <p className="text-xs text-slate-500">{formatDateTime(item.createdAt, locale)}</p>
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
          </dl>
          <div className="mt-6 whitespace-pre-line border-t border-slate-100 pt-5 text-sm leading-relaxed text-slate-700">
            {item.body}
          </div>
        </article>

        <aside className="space-y-4">
          <div className="card p-5">
            <AdminForm
              action={updateMessageStatusAction}
              submitLabel={messages["common.save"]}
              className="space-y-3"
            >
              <input type="hidden" name="csrf" value={csrf} />
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={item.id} />
              <label htmlFor="message-status" className="label">
                {messages["admin.messageStatus"]}
              </label>
              <select
                id="message-status"
                name="status"
                defaultValue={item.status}
                className="select"
              >
                <option value="NEW">{messages["status.NEW"]}</option>
                <option value="READ">{messages["status.READ"]}</option>
                <option value="ARCHIVED">{messages["status.ARCHIVED"]}</option>
              </select>
            </AdminForm>
          </div>
          <div className="card p-5 text-sm">
            <Link href={`/${locale}/admin/messages`} className="link">
              ← {messages["common.back"]}
            </Link>
            <div className="mt-4 border-t border-slate-100 pt-3">
              <AdminDeleteForm
                action={deleteMessageAction}
                hidden={{ csrf, locale, id: item.id }}
                label={messages["common.delete"]}
                confirmText={messages["common.confirmDelete"]}
              />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
