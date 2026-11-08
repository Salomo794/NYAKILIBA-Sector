import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getNewsBySlug, getRelatedNews } from "@/lib/queries";
import { formatDate, localized, splitParagraphs } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const news = await getNewsBySlug(slug);
  if (!news) return {};
  return buildMetadata({
    locale,
    title: localized(news, "title", locale),
    description: localized(news, "excerpt", locale),
    path: `/news/${news.slug}`,
  });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const news = await getNewsBySlug(slug);
  if (!news) notFound();

  const related = await getRelatedNews(news.slug, 3);
  const title = localized(news, "title", locale);
  const excerpt = localized(news, "excerpt", locale);
  const category = localized(news, "category", locale);
  const body = splitParagraphs(localized(news, "body", locale));

  return (
    <article className="pb-16">
      <div className="relative isolate overflow-hidden bg-ink py-16 text-white sm:py-24">
        {news.coverImage ? (
          <>
            <Image
              src={news.coverImage}
              alt={news.coverAlt ?? title}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/70 to-ink/90"
            />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(212,63,118,0.5),transparent_50%)]"
          />
        )}
        <div className="container-page relative max-w-4xl">
          <Link
            href={`/${locale}/news`}
            className="inline-flex items-center gap-1 rounded text-sm font-semibold text-sunshine-300 hover:underline"
          >
            <span aria-hidden="true">←</span> {messages["news.back"]}
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {category ? <span className="badge-yellow">{category}</span> : null}
            <p className="text-sm text-slate-300">
              {messages["news.publishedOn"]}{" "}
              {formatDate(news.publishedAt ?? news.createdAt, locale)}
            </p>
          </div>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200">{excerpt}</p>
        </div>
      </div>

      <div className="container-page mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="prose-news max-w-3xl">
          {body.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          <div className="mt-8">
            <Link href={`/${locale}/news`} className="btn-outline">
              <span aria-hidden="true">←</span> {messages["news.back"]}
            </Link>
          </div>
        </div>

        <aside>
          <h2 className="text-lg font-extrabold text-ink">{messages["news.related"]}</h2>
          <div className="mt-4 space-y-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/${locale}/news/${item.slug}`}
                className="card block p-4 hover:border-pink-200"
              >
                <p className="text-xs font-semibold text-slate-500">
                  {formatDate(item.publishedAt ?? item.createdAt, locale)}
                </p>
                <p className="mt-1 font-bold text-ink">{localized(item, "title", locale)}</p>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                  {localized(item, "excerpt", locale)}
                </p>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </article>
  );
}
