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
  const href = `/${locale}/news/${news.slug}`;

  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      <Link
        href={href}
        className="relative block aspect-[16/10] overflow-hidden border-b border-slate-200 bg-slate-100"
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
            className="h-full w-full bg-[linear-gradient(135deg,#16263c_0%,#274268_55%,#3d679c_100%)]"
          />
        )}
        {category ? (
          <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-800 shadow-soft ring-1 ring-inset ring-brand-200">
            {category}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {publishedOn}: <span className="tabular-nums">{formatDate(date, locale)}</span>
        </p>
        <h3 className="mt-2.5 text-[1.0625rem] font-bold leading-snug text-ink">
          <Link href={href} className="transition hover:text-brand-800">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{excerpt}</p>
        <Link
          href={href}
          className="mt-5 inline-flex items-center gap-1.5 border-t border-slate-100 pt-4 text-[13px] font-semibold text-brand-700 transition hover:gap-2.5 hover:text-brand-900"
        >
          {readMore} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
