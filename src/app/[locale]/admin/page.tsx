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
import { AdminIcon } from "@/components/admin/icons";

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
  const ACTIVITY_DAYS = 14;
  const activityStart = new Date();
  activityStart.setUTCHours(0, 0, 0, 0);
  activityStart.setUTCDate(activityStart.getUTCDate() - (ACTIVITY_DAYS - 1));

  const [
    newMessages,
    pendingRequests,
    publishedNews,
    upcomingEvents,
    recentMessages,
    recentRequests,
    statusGroups,
    activityMessages,
    activityRequests,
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
    admin
      ? prisma.serviceRequest.groupBy({ by: ["status"], _count: { _all: true } })
      : Promise.resolve([]),
    admin
      ? prisma.message.findMany({
          where: { createdAt: { gte: activityStart } },
          select: { createdAt: true },
        })
      : Promise.resolve([]),
    admin
      ? prisma.serviceRequest.findMany({
          where: { createdAt: { gte: activityStart } },
          select: { createdAt: true },
        })
      : Promise.resolve([]),
  ]);

  const dayKey = (date: Date) => date.toISOString().slice(0, 10);
  const activity = Array.from({ length: ACTIVITY_DAYS }, (_, index) => {
    const day = new Date(activityStart.getTime() + index * 86_400_000);
    const key = dayKey(day);
    return {
      key,
      day,
      messages: activityMessages.filter((item) => dayKey(item.createdAt) === key).length,
      requests: activityRequests.filter((item) => dayKey(item.createdAt) === key).length,
    };
  });
  const activityMax = Math.max(
    1,
    ...activity.map((item) => Math.max(item.messages, item.requests)),
  );
  const activityTotal = activity.reduce((sum, item) => sum + item.messages + item.requests, 0);

  const statusOrder = ["RECEIVED", "IN_PROGRESS", "DONE"] as const;
  const statusCounts = statusOrder.map((key) => ({
    key,
    count: statusGroups.find((group) => group.status === key)?._count._all ?? 0,
  }));
  const statusTotal = statusCounts.reduce((sum, item) => sum + item.count, 0);
  const statusBar: Record<string, string> = {
    RECEIVED: "bg-gold-400",
    IN_PROGRESS: "bg-sky-500",
    DONE: "bg-emerald-500",
  };

  const quickActions = [
    { href: `/${locale}/admin/news/new`, label: messages["admin.newNews"], icon: "/admin/news" },
    {
      href: `/${locale}/admin/events/new`,
      label: messages["admin.newEvent"],
      icon: "/admin/events",
    },
    {
      href: `/${locale}/admin/gallery/new`,
      label: messages["admin.newPhoto"],
      icon: "/admin/gallery",
    },
  ];

  const cards = [
    admin
      ? {
          label: messages["admin.summaryMessages"],
          value: newMessages,
          hint: messages["admin.newMessages"],
          href: `/${locale}/admin/messages`,
          icon: "/admin/messages",
          tone: "bg-brand-100 text-brand-700",
        }
      : null,
    admin
      ? {
          label: messages["admin.summaryRequests"],
          value: pendingRequests,
          hint: messages["admin.pendingRequests"],
          href: `/${locale}/admin/requests`,
          icon: "/admin/requests",
          tone: "bg-gold-100 text-gold-700",
        }
      : null,
    {
      label: messages["admin.summaryNews"],
      value: publishedNews,
      hint: messages["admin.news"],
      href: `/${locale}/admin/news`,
      icon: "/admin/news",
      tone: "bg-sky-100 text-sky-700",
    },
    {
      label: messages["admin.summaryEvents"],
      value: upcomingEvents,
      hint: messages["admin.events"],
      href: `/${locale}/admin/events`,
      icon: "/admin/events",
      tone: "bg-emerald-100 text-emerald-700",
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
          <Link key={card.label} href={card.href} className="stat-card">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-black tabular-nums text-ink">{card.value}</p>
              <p className="mt-1 truncate text-xs text-slate-400">{card.hint}</p>
            </div>
            <span className={`stat-icon ${card.tone}`}>
              <AdminIcon name={card.icon} />
            </span>
          </Link>
        ))}
      </div>

      <section className="card mt-6 flex flex-wrap items-center gap-3 p-4">
        <Link
          href={`/${locale}/account/settings#name`}
          className="btn-primary gap-2 px-4 py-2 text-xs"
        >
          {messages["account.changeName"]}
        </Link>
        <Link
          href={`/${locale}/account/settings#password`}
          className="btn-outline gap-2 px-4 py-2 text-xs"
        >
          {messages["auth.changePassword"]}
        </Link>
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="btn-outline gap-2 px-4 py-2 text-xs"
          >
            <AdminIcon name="plus" width={16} height={16} />
            {action.label}
          </Link>
        ))}
      </section>

      {admin ? (
        <section className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">{messages["admin.activity"]}</h2>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
                {messages["admin.activityMessages"]}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />
                {messages["admin.activityRequests"]}
              </span>
            </div>
          </div>
          {activityTotal === 0 ? (
            <p className="mt-4 text-sm text-slate-500">{messages["common.noItems"]}</p>
          ) : (
            <ul className="mt-5 flex h-40 items-end gap-1.5 sm:gap-2" role="list">
              {activity.map((item) => (
                <li
                  key={item.key}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  title={`${formatDate(item.day, locale)}: ${item.messages} / ${item.requests}`}
                >
                  <span className="sr-only">
                    {formatDate(item.day, locale)}: {messages["admin.activityMessages"]}{" "}
                    {item.messages}, {messages["admin.activityRequests"]} {item.requests}
                  </span>
                  <div
                    className="flex h-full w-full items-end justify-center gap-0.5"
                    aria-hidden="true"
                  >
                    <span
                      className="w-full max-w-[14px] rounded-t bg-brand-500"
                      style={{
                        height: `${(item.messages / activityMax) * 100}%`,
                        minHeight: item.messages ? 4 : 0,
                      }}
                    />
                    <span
                      className="w-full max-w-[14px] rounded-t bg-gold-400"
                      style={{
                        height: `${(item.requests / activityMax) * 100}%`,
                        minHeight: item.requests ? 4 : 0,
                      }}
                    />
                  </div>
                  <span className="text-[0.65rem] tabular-nums text-slate-400" aria-hidden="true">
                    {item.day.getUTCDate()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {admin && statusTotal > 0 ? (
        <section className="card mt-6 p-5">
          <h2 className="text-lg font-bold text-ink">{messages["admin.summaryRequests"]}</h2>
          <div
            className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={statusCounts
              .map(
                (item) =>
                  `${messages[`status.${item.key}` as keyof typeof messages]}: ${item.count}`,
              )
              .join(", ")}
          >
            {statusCounts.map((item) =>
              item.count > 0 ? (
                <span
                  key={item.key}
                  className={statusBar[item.key]}
                  style={{ width: `${(item.count / statusTotal) * 100}%` }}
                />
              ) : null,
            )}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {statusCounts.map((item) => (
              <li key={item.key} className="flex items-center gap-2 text-slate-600">
                <span className={`h-2.5 w-2.5 rounded-full ${statusBar[item.key]}`} />
                {messages[`status.${item.key}` as keyof typeof messages]}
                <strong className="tabular-nums text-ink">{item.count}</strong>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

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
