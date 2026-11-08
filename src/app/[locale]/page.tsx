import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { getSiteSettings } from "@/lib/settings";
import { getLatestNews, getPublishedServices, getUpcomingEvents } from "@/lib/queries";
import { truncate } from "@/lib/utils";
import { NewsCard } from "@/components/site/news-card";
import { EventList } from "@/components/site/event-list";
import { ServiceCard } from "@/components/site/service-card";
import { EmptyState, SectionHeading } from "@/components/site/page-hero";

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
    { href: "/about", title: messages["nav.about"], text: messages["about.intro"] },
    { href: "/services", title: messages["nav.services"], text: messages["services.intro"] },
    { href: "/news", title: messages["nav.news"], text: messages["news.intro"] },
    { href: "/events", title: messages["nav.events"], text: messages["events.intro"] },
    { href: "/gallery", title: messages["nav.gallery"], text: messages["gallery.intro"] },
    { href: "/contact", title: messages["nav.contact"], text: messages["contact.intro"] },
  ];

  const stats = [
    { label: messages["about.population"], value: settings.stats.population },
    { label: messages["about.cells"], value: settings.stats.cells },
    { label: messages["about.villages"], value: settings.stats.villages },
  ];

  return (
    <>
      <section className="relative isolate flex min-h-[78vh] items-center overflow-hidden bg-slate-950">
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
          className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-900/60 to-slate-950/95"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_15%,rgba(242,194,48,0.18),transparent_35%),radial-gradient(ellipse_at_85%_20%,rgba(212,63,118,0.22),transparent_40%)]"
        />
        <div className="container-page relative py-24 text-center text-white sm:py-28 lg:py-32">
          <p className="mx-auto inline-flex items-center rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-sunshine-200 shadow-sm backdrop-blur">
            {messages["home.heroTagline"]}
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            {messages["home.heroTitle"]}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-200/95 sm:text-lg">
            {messages["home.heroText"]}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/services`} className="btn-primary min-w-[11rem] px-6 py-3 text-sm">
              {messages["home.ctaServices"]}
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="btn min-w-[11rem] border border-white/25 bg-white/10 px-6 py-3 text-sm text-white backdrop-blur hover:bg-white/15"
            >
              {messages["home.ctaContact"]}
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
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
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="card group relative overflow-hidden border-l-4 border-l-pink-600 p-5 transition duration-200 hover:-translate-y-px sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-pink-50 opacity-0 transition group-hover:opacity-100"
                />
                <p className="relative text-3xl font-black tracking-tight text-pink-700">{stat.value}</p>
                <p className="relative mt-1 text-sm font-semibold text-slate-600">{stat.label}</p>
              </div>
            ))}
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
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${locale}${link.href}`}
                className="card group p-5 transition duration-200 hover:-translate-y-0.5 hover:border-pink-200/70 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold tracking-tight text-ink transition group-hover:text-pink-700">
                    {link.title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sunshine-50 text-sunshine-700 ring-1 ring-inset ring-sunshine-200 transition group-hover:bg-sunshine-100"
                  >
                    →
                  </span>
                </div>
                <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-slate-600">
                  {truncate(link.text, 130)}
                </p>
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
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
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

      <section className="relative overflow-hidden bg-gradient-to-br from-pink-800 via-pink-900 to-slate-900 py-16 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_20%,rgba(242,194,48,0.16),transparent_35%),radial-gradient(ellipse_at_90%_80%,rgba(255,255,255,0.06),transparent_30%)]"
        />
        <div className="container-page relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{messages["contact.title"]}</h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-pink-50/90 sm:text-base">
              {messages["contact.intro"]}
            </p>
          </div>
          <Link href={`/${locale}/contact`} className="btn-primary shrink-0 px-6 py-3 text-sm">
            {messages["home.ctaContact"]}
          </Link>
        </div>
      </section>
    </>
  );
}
