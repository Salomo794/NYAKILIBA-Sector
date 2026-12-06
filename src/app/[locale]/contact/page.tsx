import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { getSiteSettings, telHref } from "@/lib/settings";
import { getCsrfToken } from "@/lib/auth/csrf";
import { PageHero } from "@/components/site/page-hero";
import { FollowUs } from "@/components/site/follow-us";
import { ContactForm } from "@/components/forms/contact-form";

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
    title: messages["contact.title"],
    description: messages["contact.intro"],
    path: "/contact",
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const [settings, csrf] = await Promise.all([getSiteSettings(), getCsrfToken()]);

  const mapSrc = settings.mapUrl || SITE.mapEmbedFallback;

  return (
    <>
      <PageHero
        eyebrow={messages["nav.contact"]}
        title={messages["contact.title"]}
        lead={messages["contact.intro"]}
      />

      <section className="section">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-xl font-extrabold text-ink">{messages["contact.address"]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {settings.address[locale]}
            </p>

            <dl className="mt-6 space-y-4">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.officeEmail"]}
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {settings.contactEmail ? (
                    <a href={`mailto:${settings.contactEmail}`} className="link">
                      {settings.contactEmail}
                    </a>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.call"]}
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {settings.contactPhone ? (
                    <a href={telHref(settings.contactPhone)} className="link">
                      {settings.contactPhone}
                    </a>
                  ) : null}
                  {settings.contactPhoneInternational ? (
                    <a
                      href={telHref(settings.contactPhoneInternational)}
                      className="link mt-1 block"
                    >
                      {settings.contactPhoneInternational}
                    </a>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  {messages["contact.officeHours"]}
                </dt>
                <dd className="mt-1 text-sm font-semibold">{settings.hours[locale]}</dd>
              </div>
            </dl>

            <FollowUs
              social={settings.social}
              heading={messages["social.followUs"]}
              variant="inline"
              labels={{
                instagram: messages["social.followOnInstagram"],
                facebook: messages["social.followOnFacebook"],
                x: messages["social.followOnX"],
              }}
            />

            <h3 className="mt-8 text-sm font-bold uppercase tracking-wide text-slate-600">
              {messages["contact.map"]}
            </h3>
            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
              <iframe
                src={mapSrc}
                title={messages["contact.map"]}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-64 w-full border-0"
              />
            </div>
          </div>

          <ContactForm locale={locale} csrf={csrf} messages={messages} />
        </div>
      </section>
    </>
  );
}
