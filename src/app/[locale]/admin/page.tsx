import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/auth/session";
import { isAdmin } from "@/lib/auth/rbac";
import { formatDate, formatDateTime, localized } from "@/lib/utils";
import { badgeClassForStatus } from "@/lib/status";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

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
    title: messages["admin.dashboard"],
    description: messages["admin.overview"],
    path: "/admin",
    noIndex: true,
  });
}

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const user = await requireStaff(locale, `/${locale}/admin`);
  const admin = isAdmin(user.role);

  const [
    newMessages,
    pendingRequests,
    publishedNews,
    upcomingEvents,
    recentMessages,
    recentRequests,
  ] = await Promise.all([
    admin ? prisma.message.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    admin
      ? prisma.serviceRequest.count({ where: { status: { not: "DONE" } } })
      : Promise.resolve(0),
    prisma.news.count({ where: { published: true } }),
    prisma.event.count({ where: { published: true, startsAt: { gte: new Date() } } }),
    admin
      ? prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 })
      : Promise.resolve([]),
    admin
      ? prisma.serviceRequest.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          include: { service: true },
        })
      : Promise.resolve([]),
  ]);

  const cards = [
    admin
      ? {
          label: messages["admin.summaryMessages"],
          value: newMessages,
          hint: messages["admin.newMessages"],
          href: `/${locale}/admin/messages`,
        }
      : null,
    admin
      ? {
          label: messages["admin.summaryRequests"],
          value: pendingRequests,
          hint: messages["admin.pendingRequests"],
          href: `/${locale}/admin/requests`,
        }
      : null,
    {
      label: messages["admin.summaryNews"],
      value: publishedNews,
      hint: messages["admin.news"],
      href: `/${locale}/admin/news`,
    },
    {
      label: messages["admin.summaryEvents"],
      value: upcomingEvents,
      hint: messages["admin.events"],
      href: `/${locale}/admin/events`,
    },
  ].filter((card): card is NonNullable<typeof card> => card !== null);

  return (
    <>
      <AdminPageHeader
        title={`${messages["admin.welcome"]}, ${user.name}`}
        intro={messages["admin.overview"]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="card p-5 hover:border-pink-200">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-black text-pink-700">{card.value}</p>
            <p className="mt-1 text-xs text-slate-400">{card.hint}</p>
          </Link>
        ))}
      </div>

      {admin ? (
        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <section className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-ink">{messages["admin.recentMessages"]}</h2>
              <Link href={`/${locale}/admin/messages`} className="link text-sm">
                {messages["admin.viewAll"]}
              </Link>
            </div>
            {recentMessages.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {recentMessages.map((message) => (
                  <li key={message.id} className="py-3">
                    <Link
                      href={`/${locale}/admin/messages/${message.id}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-ink">
                          {message.subject || message.name}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {message.email}
                        </span>
                      </span>
                      <span className={badgeClassForStatus(message.status)}>
                        {messages[`status.${message.status}` as keyof typeof messages] ??
                          message.status}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">{messages["common.noItems"]}</p>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-ink">{messages["admin.recentRequests"]}</h2>
              <Link href={`/${locale}/admin/requests`} className="link text-sm">
                {messages["admin.viewAll"]}
              </Link>
            </div>
            {recentRequests.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {recentRequests.map((request) => (
                  <li key={request.id} className="py-3">
                    <Link
                      href={`/${locale}/admin/requests/${request.id}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-sm font-bold text-ink">
                          {request.trackingCode}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {request.service
                            ? localized(request.service, "title", locale)
                            : request.name}
                        </span>
                      </span>
                      <span className={badgeClassForStatus(request.status)}>
                        {messages[`status.${request.status}` as keyof typeof messages] ??
                          request.status}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-500">{messages["common.noItems"]}</p>
            )}
          </section>
        </div>
      ) : (
        <div className="card mt-8 p-5">
          <h2 className="text-lg font-bold text-ink">{messages["admin.allItems"]}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {messages["admin.lastUpdated"]}: {formatDate(new Date(), locale)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{formatDateTime(new Date(), locale)}</p>
        </div>
      )}
    </>
  );
}
