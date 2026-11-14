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

  const stats = [
    { label: messages["about.population"], value: settings.stats.population },
    { label: messages["about.cells"], value: settings.stats.cells },
    { label: messages["about.villages"], value: settings.stats.villages },
  ];

  return (
    <>
      <section className="relative isolate flex min-h-[80vh] items-center overflow-hidden bg-ink">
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
          className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/55 to-ink/90"
        />
        <div className="container-page relative pb-32 pt-20 text-center text-white sm:pb-36 sm:pt-28">
          <p className="mx-auto inline-flex rounded-full border border-sunshine-300/60 bg-ink/40 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sunshine-300">
            {messages["home.heroTagline"]}
          </p>
          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            {messages["home.heroTitle"]}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {messages["home.heroText"]}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/services`} className="btn-primary px-6 py-3 text-sm">
              {messages["home.ctaServices"]}
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="btn border border-white/40 bg-white/10 px-6 py-3 text-sm text-white hover:bg-white/20"
            >
              {messages["home.ctaContact"]}
            </Link>
          </div>
        </div>
      </section>

      <section aria-label={messages["about.title"]} className="relative z-10 -mt-16 sm:-mt-20">
        <div className="container-page">
          <dl className="card grid divide-y divide-slate-100 overflow-hidden sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map((stat) => (
              <div key={stat.label} className="px-6 py-6 text-center">
                <dd className="text-3xl font-black tabular-nums text-pink-700 sm:text-4xl">
                  {stat.value}
                </dd>
                <dt className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">{messages["about.title"]}</p>
            <h2 className="section-title">{messages["home.welcomeTitle"]}</h2>
            <p className="section-lead">{messages["home.welcomeText"]}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${locale}/about`} className="btn-primary">
                {messages["home.learnMore"]}
              </Link>
              <Link href={`/${locale}/contacts`} className="btn-outline">
                {messages["nav.contacts"]}
              </Link>
            </div>
          </div>
          <div className="card border-t-4 border-t-sunshine-400 p-6">
            <h3 className="text-lg font-extrabold text-ink">{messages["footer.contact"]}</h3>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.address"]}
                </dt>
                <dd className="mt-0.5 text-slate-700">{settings.address[locale]}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["footer.hours"]}
                </dt>
                <dd className="mt-0.5 text-slate-700">{settings.hours[locale]}</dd>
              </div>
              {settings.contactPhone ? (
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {messages["contact.call"]}
                  </dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                      className="font-semibold text-pink-700 hover:underline"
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
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${locale}${link.href}`}
                className="card group p-5 transition hover:-translate-y-0.5 hover:border-pink-200"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-ink group-hover:text-pink-700">
                    {link.title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sunshine-100 text-sunshine-700 transition group-hover:bg-pink-600 group-hover:text-white"
                  >
                    <AdminIcon name={link.icon} />
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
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

      <section className="bg-gradient-to-r from-pink-800 to-ink py-14 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">{messages["contact.title"]}</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-200 sm:text-base">
              {messages["contact.intro"]}
            </p>
          </div>
          <Link href={`/${locale}/contact`} className="btn-primary px-6 py-3">
            {messages["home.ctaContact"]}
          </Link>
        </div>
      </section>
    </>
  );
}
