import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { getContactNumbers } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";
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
    title: messages["contacts.title"],
    description: messages["contacts.intro"],
    path: "/contacts",
  });
}

export default async function ContactsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const [numbers, settings] = await Promise.all([getContactNumbers(), getSiteSettings()]);

  const groups = [
    { key: "EMERGENCY", title: messages["contacts.emergency"], className: "badge-brand" },
    { key: "OFFICE", title: messages["contacts.office"], className: "badge-blue" },
    { key: "OTHER", title: messages["contacts.other"], className: "badge-slate" },
  ] as const;

  return (
    <>
      <PageHero
        eyebrow={messages["nav.contacts"]}
        title={messages["contacts.title"]}
        lead={messages["contacts.intro"]}
      />

      <section className="section">
        <div className="container-page">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-ink">{settings.address[locale]}</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.officeEmail"]}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {settings.contactEmail ? (
                    <a href={`mailto:${settings.contactEmail}`} className="link">
                      {settings.contactEmail}
                    </a>
                  ) : (
                    <span className="text-slate-400">[Placeholder: email]</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.call"]}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {settings.contactPhone ? (
                    <a href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`} className="link">
                      {settings.contactPhone}
                    </a>
                  ) : (
                    <span className="text-slate-400">[Placeholder: phone]</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.officeHours"]}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{settings.hours[locale]}</dd>
              </div>
            </dl>
          </div>

          {numbers.length > 0 ? (
            <div className="mt-10 space-y-10">
              {groups.map((group) => {
                const items = numbers.filter((number) => number.category === group.key);
                if (items.length === 0) return null;
                return (
                  <div key={group.key}>
                    <h2 className="section-title">{group.title}</h2>
                    <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((number) => (
                        <li
                          key={number.id}
                          className="card flex items-center justify-between gap-4 p-5"
                        >
                          <div>
                            <p className="text-sm font-bold text-ink">
                              {localized(number, "label", locale)}
                            </p>
                            <p className="mt-1 font-mono text-base font-bold text-brand-700">
                              {number.phone}
                            </p>
                          </div>
                          {!number.phone.includes("Placeholder") ? (
                            <a
                              href={`tel:${number.phone.replace(/\s+/g, "")}`}
                              className="btn-outline shrink-0 px-4 py-2 text-xs"
                            >
                              {messages["contacts.call"]}
                            </a>
                          ) : (
                            <span className={group.className}>[Placeholder]</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState>{messages["contacts.noContacts"]}</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
