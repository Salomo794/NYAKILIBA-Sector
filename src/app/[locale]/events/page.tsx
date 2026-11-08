import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getPastEvents, getUpcomingEvents } from "@/lib/queries";
import { EventList } from "@/components/site/event-list";
import { EmptyState, PageHero } from "@/components/site/page-hero";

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
    title: messages["events.title"],
    description: messages["events.intro"],
    path: "/events",
  });
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const [upcoming, past] = await Promise.all([getUpcomingEvents(20), getPastEvents(12)]);

  const labels = {
    location: messages["events.location"],
    starts: messages["events.starts"],
    ends: messages["events.ends"],
  };

  return (
    <>
      <PageHero
        eyebrow={messages["nav.events"]}
        title={messages["events.title"]}
        lead={messages["events.intro"]}
      />

      <section className="section">
        <div className="container-page">
          <h2 className="section-title">{messages["events.upcoming"]}</h2>
          {upcoming.length > 0 ? (
            <EventList locale={locale} events={upcoming} labels={labels} />
          ) : (
            <EmptyState>{messages["events.noEvents"]}</EmptyState>
          )}

          {past.length > 0 ? (
            <div className="mt-14">
              <h2 className="section-title">{messages["events.past"]}</h2>
              <EventList locale={locale} events={past} labels={labels} />
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
