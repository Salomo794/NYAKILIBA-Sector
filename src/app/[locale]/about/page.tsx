import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { getSiteSettings } from "@/lib/settings";
import { PageHero } from "@/components/site/page-hero";
import { GalleryLightbox } from "@/components/site/gallery-lightbox";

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
    title: messages["about.title"],
    description: messages["about.intro"],
    path: "/about",
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const settings = await getSiteSettings();

  const stats = [
    { label: messages["about.population"], value: settings.stats.population },
    { label: messages["about.cells"], value: settings.stats.cells },
    { label: messages["about.villages"], value: settings.stats.villages },
  ];

  const sections = [
    { title: messages["about.historyTitle"], body: messages["about.history"] },
    { title: messages["about.missionTitle"], body: messages["about.mission"] },
    { title: messages["about.visionTitle"], body: messages["about.vision"] },
  ];

  return (
    <>
      <PageHero
        eyebrow={messages["site.tagline"]}
        title={messages["about.title"]}
        lead={messages["about.intro"]}
      />

      <section className="section">
        <div className="container-page grid items-start gap-10 lg:grid-cols-2">
          <div>
            <GalleryLightbox
              items={[
                {
                  id: "sector-office",
                  url: SITE.officePhoto,
                  alt: messages["about.photoAlt"],
                  caption: messages["about.caption"],
                },
              ]}
              labels={{
                enlarge: messages["gallery.enlarge"],
                close: messages["gallery.close"],
                previous: messages["common.previous"],
                next: messages["common.next"],
              }}
              columns={1}
            />
            <p className="mt-3 text-center text-sm text-slate-500">{messages["about.caption"]}</p>
          </div>

          <div>
            <p className="eyebrow">{messages["about.statsTitle"]}</p>
            <h2 className="section-title">{settings.address[locale]}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="card p-5 text-center">
                  <p className="text-3xl font-black text-pink-700">{stat.value}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4">
              {sections.map((section) => (
                <article key={section.title} className="card p-5">
                  <h3 className="text-lg font-bold text-ink">{section.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{section.body}</p>
                </article>
              ))}
            </div>

            <p className="mt-6 rounded-xl border border-sunshine-200 bg-sunshine-50 p-4 text-sm font-semibold text-sunshine-900">
              {messages["about.placeholder"]}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
