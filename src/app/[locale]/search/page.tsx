import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages, interpolate } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { searchContent, type SearchResult } from "@/lib/queries";
import { PageHero } from "@/components/site/page-hero";
import { searchSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { q } = await searchParams;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  const metadata = buildMetadata({
    locale,
    title: messages["search.title"],
    description: messages["search.hint"],
    path: "/search",
  });
  if (q) {
    return {
      ...metadata,
      robots: { index: false, follow: true },
      title: { absolute: `${q} | ${messages["search.title"]}` },
    };
  }
  return metadata;
}

function typeLabel(type: SearchResult["type"], messages: ReturnType<typeof getMessages>): string {
  switch (type) {
    case "news":
      return messages["nav.news"];
    case "event":
      return messages["nav.events"];
    case "service":
      return messages["nav.services"];
    case "leader":
      return messages["nav.leadership"];
    case "gallery":
      return messages["nav.gallery"];
    default:
      return messages["search.resultsTitle"];
  }
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { q: rawQuery } = await searchParams;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const q = searchSchema.parse({ q: rawQuery }).q;
  const results = await searchContent(q, locale);

  return (
    <>
      <PageHero
        eyebrow={messages["nav.news"]}
        title={messages["search.title"]}
        lead={messages["search.hint"]}
      >
        <form action={`/${locale}/search`} role="search" className="mt-6 flex max-w-xl">
          <label htmlFor="search-page-input" className="sr-only">
            {messages["search.placeholder"]}
          </label>
          <input
            id="search-page-input"
            type="search"
            name="q"
            defaultValue={q}
            placeholder={messages["search.placeholder"]}
            className="w-full rounded-l-full border border-r-0 border-slate-300 px-4 py-3 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <button type="submit" className="btn-primary rounded-l-none px-6 py-3">
            {messages["search.button"]}
          </button>
        </form>
      </PageHero>

      <section className="section">
        <div className="container-page max-w-4xl">
          {q ? (
            <>
              <p className="text-sm font-semibold text-slate-600">
                {interpolate(messages["search.results"], { count: results.length, query: q })}
              </p>
              {results.length > 0 ? (
                <ul className="mt-6 space-y-4">
                  {results.map((result) => (
                    <li key={result.id}>
                      <Link href={result.href} className="card block p-5 hover:border-brand-200">
                        <span className="badge-slate">{typeLabel(result.type, messages)}</span>
                        <h2 className="mt-2 text-lg font-bold text-ink">{result.title}</h2>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">
                          {result.excerpt}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="card mt-6 p-8 text-center text-sm font-semibold text-slate-500">
                  {interpolate(messages["search.noResults"], { query: q })}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-600">{messages["search.hint"]}</p>
          )}
        </div>
      </section>
    </>
  );
}
