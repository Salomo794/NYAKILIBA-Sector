import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { requireStaff } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { logoutAction } from "@/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";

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
  const roleMessage =
    user.role === "ADMIN" ? messages["admin.roleAdmin"] : messages["admin.roleStaff"];

  return (
    <div className="border-t border-slate-200 bg-slate-50">
      <div className="container-page flex flex-col gap-6 py-6 lg:flex-row lg:gap-8">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="card p-4">
            <p className="px-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              {messages["admin.dashboard"]}
            </p>
            <div className="mt-3 overflow-x-auto lg:overflow-visible">
              <div className="min-w-max lg:min-w-0">
                <AdminNav locale={locale} messages={messages} role={user.role} />
              </div>
            </div>
            <div className="mt-5 border-t border-slate-200 px-3 pt-4">
              <p className="text-sm font-bold text-ink">{user.name}</p>
              <p className="text-xs text-slate-500">{roleMessage}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                <Link href={`/${locale}`} className="link">
                  {messages["common.viewSite"]}
                </Link>
                <Link href={`/${locale}/account`} className="link">
                  {messages["nav.account"]}
                </Link>
              </div>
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

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
