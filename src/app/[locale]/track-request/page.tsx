import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getCsrfToken } from "@/lib/auth/csrf";
import { PageHero } from "@/components/site/page-hero";
import { TrackForm } from "@/components/forms/track-form";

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
    title: messages["account.trackTitle"],
    description: messages["account.trackIntro"],
    path: "/track-request",
  });
}

export default async function TrackRequestPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const csrf = await getCsrfToken();

  return (
    <>
      <PageHero
        eyebrow={messages["nav.account"]}
        title={messages["account.trackTitle"]}
        lead={messages["account.trackIntro"]}
      />
      <section className="section">
        <div className="container-page max-w-3xl">
          <TrackForm locale={locale} csrf={csrf} messages={messages} />
        </div>
      </section>
    </>
  );
}
