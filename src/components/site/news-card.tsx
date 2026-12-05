import Image from "next/image";
import Link from "next/link";
import type { News } from "@prisma/client";
import type { Locale } from "@/i18n/config";
import { formatDate, localized } from "@/lib/utils";

export function NewsCard({
  locale,
  news,
  readMore,
  publishedOn,
}: {
  locale: Locale;
  news: News;
  readMore: string;
  publishedOn: string;
}) {
  const title = localized(news, "title", locale);
  const excerpt = localized(news, "excerpt", locale);
  const category = localized(news, "category", locale);
  const date = news.publishedAt ?? news.createdAt;

  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      <Link
        href={`/${locale}/news/${news.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
        aria-label={title}
      >
        {news.coverImage ? (
          <Image
            src={news.coverImage}
            alt={news.coverAlt ?? title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full bg-[linear-gradient(135deg,#7c1d44_0%,#d43f76_55%,#f2c230_100%)]"
          />
        )}
        {category ? (
          <span className="badge-brand absolute left-3 top-3 bg-white/95 shadow-soft">
            {category}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-slate-500">
          {publishedOn}: {formatDate(date, locale)}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug text-ink">
          <Link href={`/${locale}/news/${news.slug}`} className="hover:text-brand-700">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{excerpt}</p>
        <Link
          href={`/${locale}/news/${news.slug}`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
        >
          {readMore} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
