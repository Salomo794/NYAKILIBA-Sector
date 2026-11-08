import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { getLeaders } from "@/lib/queries";
import { localized } from "@/lib/utils";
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
    title: messages["leadership.title"],
    description: messages["leadership.intro"],
    path: "/leadership",
  });
}

export default async function LeadershipPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const leaders = await getLeaders();

  return (
    <>
      <PageHero
        eyebrow={messages["nav.leadership"]}
        title={messages["leadership.title"]}
        lead={messages["leadership.intro"]}
      />

      <section className="section">
        <div className="container-page">
          {leaders.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {leaders.map((leader) => {
                const role = localized(leader, "role", locale);
                const bio = localized(leader, "bio", locale);
                const initials = leader.name
                  .replace(/\[|\]/g, "")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part.charAt(0).toUpperCase())
                  .join("");
                return (
                  <article
                    key={leader.id}
                    id={`leader-${leader.id}`}
                    className="card scroll-mt-24 p-6"
                  >
                    <div className="flex items-center gap-4">
                      {leader.photoUrl ? (
                        <Image
                          src={leader.photoUrl}
                          alt={leader.name}
                          width={96}
                          height={96}
                          sizes="96px"
                          className="h-20 w-20 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-pink-100 text-xl font-black text-pink-700"
                        >
                          {initials || "N"}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-ink">{leader.name}</h2>
                        <p className="text-sm font-semibold text-pink-700">{role}</p>
                      </div>
                    </div>
                    {bio ? (
                      <p className="mt-4 text-sm leading-relaxed text-slate-600">{bio}</p>
                    ) : (
                      <p className="mt-4 text-sm italic text-slate-400">
                        {messages["leadership.bioPlaceholder"]}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState>{messages["common.noItems"]}</EmptyState>
          )}

          {SITE.leaderLinks.length > 0 ? (
            <div className="card mt-10 p-6 sm:p-8">
              <h2 className="text-lg font-bold tracking-tight text-ink">
                {messages["leadership.resourcesTitle"]}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{messages["leadership.resourcesIntro"]}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {SITE.leaderLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-semibold text-ink transition hover:border-pink-200 hover:bg-pink-50/40 hover:text-pink-700"
                    >
                      <span className="min-w-0 truncate">{link.label}</span>
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-slate-400" fill="currentColor">
                        <path d="M11 3a1 1 0 100 2h2.586L7.293 11.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                        <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
