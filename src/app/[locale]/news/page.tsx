import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getLatestNews } from "@/lib/queries";
import { EmptyState, PageHero } from "@/components/site/page-hero";
import { NewsCard } from "@/components/site/news-card";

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
    title: messages["news.title"],
    description: messages["news.intro"],
    path: "/news",
  });
}

export default async function NewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const news = await getLatestNews(24);

  return (
    <>
      <PageHero
        eyebrow={messages["nav.news"]}
        title={messages["news.title"]}
        lead={messages["news.intro"]}
      />

      <section className="section">
        <div className="container-page">
          {news.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
            <EmptyState>{messages["news.noNews"]}</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
