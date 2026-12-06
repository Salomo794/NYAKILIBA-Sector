import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { getSiteSettings, visibleStats } from "@/lib/settings";
import { getLatestNews, getPublishedServices, getUpcomingEvents } from "@/lib/queries";
import { truncate } from "@/lib/utils";
import { NewsCard } from "@/components/site/news-card";
import { EventList } from "@/components/site/event-list";
import { ServiceCard } from "@/components/site/service-card";
import { EmptyState, SectionHeading } from "@/components/site/page-hero";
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
  return buildMetadata({ locale, description: messages["home.welcomeText"] });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);

  const [news, events, services, settings] = await Promise.all([
    getLatestNews(3),
    getUpcomingEvents(3),
    getPublishedServices(),
    getSiteSettings(),
  ]);

  const quickLinks = [
    {
      href: "/about",
      icon: "/admin/leaders",
      title: messages["nav.about"],
      text: messages["about.intro"],
    },
    {
      href: "/services",
      icon: "/admin/services",
      title: messages["nav.services"],
      text: messages["services.intro"],
    },
    {
      href: "/news",
      icon: "/admin/news",
      title: messages["nav.news"],
      text: messages["news.intro"],
    },
    {
      href: "/events",
      icon: "/admin/events",
      title: messages["nav.events"],
      text: messages["events.intro"],
    },
    {
      href: "/gallery",
      icon: "/admin/gallery",
      title: messages["nav.gallery"],
      text: messages["gallery.intro"],
    },
    {
      href: "/contact",
      icon: "/admin/messages",
      title: messages["nav.contact"],
      text: messages["contact.intro"],
    },
  ];

  // Only statistics with a confirmed value are shown; the strip disappears when all are empty.
  const stats = visibleStats(settings.stats);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink">
        <Image
          src={SITE.officePhoto}
          alt={messages["site.officeAlt"]}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_35%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink via-ink/92 to-ink/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/95 via-transparent to-ink/25"
        />
        <div className="container-page relative py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl border-l-2 border-gold-400 pl-6 text-white sm:pl-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">
              {messages["home.heroTagline"]}
            </p>
            <h1 className="mt-4 text-[2.1rem] font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              {messages["home.heroTitle"]}
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-slate-200 sm:text-lg">
              {messages["home.heroText"]}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={`/${locale}/services`} className="btn-gold px-6 py-3 text-sm">
                {messages["home.ctaServices"]}
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="btn border border-white/30 bg-white/5 px-6 py-3 text-sm text-white hover:border-white/60 hover:bg-white/15"
              >
                {messages["home.ctaContact"]}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {stats.length > 0 ? (
        <section aria-label={messages["about.title"]} className="relative z-10 -mt-14 sm:-mt-16">
          <div className="container-page">
            <dl
              className={`card grid divide-y divide-slate-200 overflow-hidden sm:divide-x sm:divide-y-0 ${
                stats.length === 1
                  ? "sm:grid-cols-1"
                  : stats.length === 2
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-3"
              }`}
            >
              {stats.map((stat) => (
                <div key={stat.key} className="px-6 py-7 text-center">
                  <dd className="text-[2rem] font-bold leading-none tabular-nums text-brand-800 sm:text-[2.25rem]">
                    {stat.value}
                  </dd>
                  <dt className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {messages[`about.${stat.key}`]}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow">{messages["about.title"]}</p>
            <h2 className="section-title">{messages["home.welcomeTitle"]}</h2>
            <p className="section-lead">{messages["home.welcomeText"]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/about`} className="btn-primary">
                {messages["home.learnMore"]}
              </Link>
              <Link href={`/${locale}/contacts`} className="btn-outline">
                {messages["nav.contacts"]}
              </Link>
            </div>
          </div>
          <div className="card overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
                {messages["footer.contact"]}
              </h3>
            </div>
            <dl className="space-y-5 px-6 py-6 text-sm">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  {messages["contact.address"]}
                </dt>
                <dd className="mt-1 leading-relaxed text-slate-700">{settings.address[locale]}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                  {messages["footer.hours"]}
                </dt>
                <dd className="mt-1 leading-relaxed text-slate-700">{settings.hours[locale]}</dd>
              </div>
              {settings.contactPhone ? (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {messages["contact.call"]}
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                      className="font-semibold text-brand-700 hover:underline hover:underline-offset-4"
                    >
                      {settings.contactPhone}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container-page">
          <SectionHeading
            eyebrow={messages["home.quickLinks"]}
            title={messages["home.quickLinks"]}
            lead={messages["home.quickLinksIntro"]}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((link) => (
              <Link key={link.href} href={`/${locale}${link.href}`} className="card group p-6">
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100 transition group-hover:bg-brand-700 group-hover:text-white group-hover:ring-brand-700"
                >
                  <AdminIcon name={link.icon} />
                </span>
                <h3 className="mt-5 text-base font-bold text-ink transition group-hover:text-brand-800">
                  {link.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {truncate(link.text, 130)}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-5 inline-flex items-center text-[13px] font-semibold text-brand-700 transition group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading
            eyebrow={messages["nav.news"]}
            title={messages["home.latestNews"]}
            action={{ href: `/${locale}/news`, label: messages["home.viewAll"] }}
          />
          {news.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <NewsCard
                  key={item.id}
                  locale={locale}
                  news={item}
                  readMore={messages["news.readMore"]}
                  publishedOn={messages["news.publishedOn"]}
                />
              ))}
            </div>
          ) : (
            <EmptyState>{messages["home.noNews"]}</EmptyState>
          )}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container-page">
          <SectionHeading
            eyebrow={messages["nav.events"]}
            title={messages["home.upcomingEvents"]}
            action={{ href: `/${locale}/events`, label: messages["home.viewAll"] }}
          />
          {events.length > 0 ? (
            <EventList
              locale={locale}
              events={events}
              labels={{
                location: messages["events.location"],
                starts: messages["events.starts"],
                ends: messages["events.ends"],
              }}
            />
          ) : (
            <EmptyState>{messages["home.noEvents"]}</EmptyState>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading
            eyebrow={messages["nav.services"]}
            title={messages["home.servicesTitle"]}
            lead={messages["home.servicesIntro"]}
            action={{ href: `/${locale}/services`, label: messages["home.viewAll"] }}
          />
          {services.length > 0 ? (
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {services.slice(0, 3).map((service) => (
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
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 py-14 text-white sm:py-16">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold-400 to-transparent"
        />
        <div className="container-page flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {messages["contact.title"]}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {messages["contact.intro"]}
            </p>
          </div>
          <Link href={`/${locale}/contact`} className="btn-gold shrink-0 px-6 py-3">
            {messages["contact.title"]}
          </Link>
        </div>
      </section>
    </>
  );
}
