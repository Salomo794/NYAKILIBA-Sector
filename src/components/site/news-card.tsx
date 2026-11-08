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
    <article className="card group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5">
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
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full bg-[linear-gradient(135deg,#7c1d44_0%,#d43f76_55%,#f2c230_100%)]"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/15 to-transparent opacity-0 transition group-hover:opacity-100" />
        {category ? (
          <span className="badge-pink absolute left-3 top-3 bg-white/95 shadow-soft ring-1 ring-black/5">
            {category}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-slate-500">
          {publishedOn}: {formatDate(date, locale)}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug tracking-tight text-ink">
          <Link
            href={`/${locale}/news/${news.slug}`}
            className="transition hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/40 rounded-sm"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{excerpt}</p>
        <Link
          href={`/${locale}/news/${news.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-pink-700 transition hover:gap-2 hover:text-pink-800"
        >
          {readMore} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
