import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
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
                          className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-brand-100 text-xl font-black text-brand-700"
                        >
                          {initials || "N"}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-ink">{leader.name}</h2>
                        <p className="text-sm font-semibold text-brand-700">{role}</p>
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
        </div>
      </section>
    </>
  );
}
