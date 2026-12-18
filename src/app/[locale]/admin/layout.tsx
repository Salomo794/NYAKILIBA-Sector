import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { requireStaff } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { logoutAction } from "@/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminThemeToggle } from "@/components/admin/theme-toggle";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const user = await requireStaff(locale, `/${locale}/admin`);
  const csrf = await getCsrfToken();
  const [unreadMessages, openRequests] =
    user.role === "ADMIN"
      ? await Promise.all([
          prisma.message.count({ where: { status: "NEW" } }),
          prisma.serviceRequest.count({ where: { status: { not: "DONE" } } }),
        ])
      : [0, 0];
  const badges = { "/admin/messages": unreadMessages, "/admin/requests": openRequests };
  const roleMessage =
    user.role === "ADMIN" ? messages["admin.roleAdmin"] : messages["admin.roleStaff"];

  return (
    <div id="admin-root" className="admin-root border-t border-slate-200 bg-slate-100/70">
      <div className="container-page flex flex-col gap-6 py-6 lg:flex-row lg:gap-8">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="card p-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-3 border-b border-slate-200 px-1 pb-4">
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-100 text-base font-black text-brand-700"
              >
                {(user.name.trim()[0] ?? "?").toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                <span className="badge-brand mt-1">{roleMessage}</span>
                <Link
                  href={`/${locale}/account/settings`}
                  className="mt-1 block text-[11px] font-semibold text-brand-700 hover:underline"
                >
                  {messages["account.settings"]}
                </Link>
              </div>
            </div>
            <p className="mt-4 px-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              {messages["admin.dashboard"]}
            </p>
            <div className="mt-3 overflow-x-auto lg:overflow-visible">
              <div className="min-w-max lg:min-w-0">
                <AdminNav locale={locale} messages={messages} role={user.role} badges={badges} />
              </div>
            </div>
            <div className="mt-5 border-t border-slate-200 px-3 pt-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <Link href={`/${locale}`} className="link">
                  {messages["common.viewSite"]}
                </Link>
                <Link href={`/${locale}/account`} className="link">
                  {messages["nav.account"]}
                </Link>
                <Link href={`/${locale}/account/settings`} className="link">
                  {messages["account.settings"]}
                </Link>
              </div>
              <AdminThemeToggle
                darkLabel={messages["admin.themeDark"]}
                lightLabel={messages["admin.themeLight"]}
              />
              <form action={logoutAction} className="mt-3">
                <input type="hidden" name="csrf" value={csrf} />
                <input type="hidden" name="locale" value={locale} />
                <button
                  type="submit"
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  {messages["auth.logout"]}
                </button>
              </form>
            </div>
          </div>
        </aside>

        <main className="admin-shell min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
