import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getCsrfToken } from "@/lib/auth/csrf";
import { getCurrentUser } from "@/lib/auth/session";
import { getPublishedServices } from "@/lib/queries";
import { localized } from "@/lib/utils";
import { PageHero } from "@/components/site/page-hero";
import { RequestForm } from "@/components/forms/request-form";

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
    title: messages["account.requestTitle"],
    description: messages["account.requestIntro"],
    path: "/request-service",
  });
}

export default async function RequestServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { service } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);

  const [csrf, services, user] = await Promise.all([
    getCsrfToken(),
    getPublishedServices(),
    getCurrentUser(),
  ]);

  const serviceOptions = services.map((item) => ({
    id: item.id,
    title: localized(item, "title", locale),
  }));
  const defaultServiceId = serviceOptions.some((item) => item.id === service) ? service : undefined;

  return (
    <>
      <PageHero
        eyebrow={messages["nav.account"]}
        title={messages["account.requestTitle"]}
        lead={messages["account.requestIntro"]}
      />
      <section className="section">
        <div className="container-page max-w-3xl">
          <RequestForm
            locale={locale}
            csrf={csrf}
            messages={messages}
            services={serviceOptions}
            defaultServiceId={defaultServiceId}
            defaultName={user?.name}
            defaultEmail={user?.email}
            showGuestHint={!user}
          />
        </div>
      </section>
    </>
  );
}
