import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getCsrfToken } from "@/lib/auth/csrf";
import { logoutAction } from "@/actions/auth";
import { formatDate, localized } from "@/lib/utils";
import { badgeClassForStatus } from "@/lib/status";
import { EmptyState } from "@/components/site/page-hero";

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
    title: messages["account.title"],
    description: messages["account.intro"],
    path: "/account",
  });
}

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { error } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const user = await requireUser(locale, `/${locale}/account`);
  const csrf = await getCsrfToken();

  const requests = await prisma.serviceRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { service: true },
  });

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{messages["nav.account"]}</p>
            <h1 className="mt-2 text-3xl font-black text-ink">{messages["account.title"]}</h1>
            <p className="mt-2 text-sm text-slate-600">{messages["account.intro"]}</p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {user.name} · <span className="font-normal text-slate-600">{user.email}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${locale}/request-service`} className="btn-primary">
              {messages["account.newRequest"]}
            </Link>
            <Link href={`/${locale}/account/settings`} className="btn-outline">
              {messages["account.settings"]}
            </Link>
            <Link href={`/${locale}/account/password`} className="btn-outline">
              {messages["auth.changePassword"]}
            </Link>
            <form action={logoutAction}>
              <input type="hidden" name="csrf" value={csrf} />
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="btn-outline">
                {messages["auth.logout"]}
              </button>
            </form>
          </div>
        </div>

        {error === "forbidden" ? (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
          >
            {messages["auth.adminOnly"]}
          </p>
        ) : null}

        <h2 className="section-title mt-10">{messages["account.requests"]}</h2>

        {requests.length > 0 ? (
          <ul className="mt-5 space-y-4">
            {requests.map((request) => (
              <li key={request.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      {messages["account.trackingCode"]}
                    </p>
                    <p className="font-mono text-lg font-bold text-ink">{request.trackingCode}</p>
                  </div>
                  <span className={badgeClassForStatus(request.status)}>
                    {messages[`status.${request.status}` as keyof typeof messages] ??
                      request.status}
                  </span>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-slate-500">{messages["account.service"]}</dt>
                    <dd className="mt-0.5 text-ink">
                      {request.service
                        ? localized(request.service, "title", locale)
                        : messages["common.none"]}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">
                      {messages["account.submittedAt"]}
                    </dt>
                    <dd className="mt-0.5 text-ink">{formatDate(request.createdAt, locale)}</dd>
                  </div>
                </dl>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {request.details}
                </p>
                {request.adminNote ? (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                    <p className="font-bold text-slate-700">{messages["account.details_label"]}</p>
                    <p className="mt-1 whitespace-pre-line text-slate-600">{request.adminNote}</p>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5">
            <EmptyState>{messages["account.noRequests"]}</EmptyState>
          </div>
        )}
      </div>
    </section>
  );
}
