import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getPublishedServices } from "@/lib/queries";
import { EmptyState, PageHero } from "@/components/site/page-hero";
import { ServiceCard } from "@/components/site/service-card";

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
    title: messages["services.title"],
    description: messages["services.intro"],
    path: "/services",
  });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const services = await getPublishedServices();

  return (
    <>
      <PageHero
        eyebrow={messages["nav.services"]}
        title={messages["services.title"]}
        lead={messages["services.intro"]}
      />

      <section className="section">
        <div className="container-page">
          {services.length > 0 ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  locale={locale}
                  service={service}
                  labels={{
                    howItWorks: messages["services.howItWorks"],
                    downloadForm: messages["services.downloadForm"],
                    noForm: messages["services.noForm"],
                    requestService: messages["services.requestService"],
                  }}
                />
              ))}
            </div>
          ) : (
            <EmptyState>{messages["common.noItems"]}</EmptyState>
          )}

          <div className="mt-10 rounded-2xl bg-slate-900 p-6 text-white sm:flex sm:items-center sm:justify-between">
            <p className="text-sm font-semibold sm:text-base">{messages["services.contactHint"]}</p>
            <div className="mt-4 flex flex-wrap gap-3 sm:mt-0">
              <Link href={`/${locale}/contact`} className="btn-primary">
                {messages["contact.title"]}
              </Link>
              <Link
                href={`/${locale}/contacts`}
                className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                {messages["nav.contacts"]}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
