import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, htmlLang, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/session";
import { getSiteSettings, activeSocialLinks } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { getBaseUrl } from "@/lib/base-url";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { BackToTop } from "@/components/site/back-to-top";
import { SITE } from "@/lib/site";
import "@/app/globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata({ locale });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const [user, settings] = await Promise.all([getCurrentUser(), getSiteSettings()]);

  const labels = {
    skip: messages["header.skip"],
    siteName: messages["site.name"],
    tagline: messages["site.tagline"],
    home: messages["nav.home"],
    about: messages["nav.about"],
    leadership: messages["nav.leadership"],
    services: messages["nav.services"],
    news: messages["nav.news"],
    events: messages["nav.events"],
    gallery: messages["nav.gallery"],
    contact: messages["nav.contact"],
    contacts: messages["nav.contacts"],
    account: messages["nav.account"],
    settings: messages["account.settings"],
    admin: messages["nav.admin"],
    login: messages["nav.login"],
    searchLabel: messages["header.searchLabel"],
    searchPlaceholder: messages["search.placeholder"],
    language: messages["header.language"],
    openMenu: messages["header.openMenu"],
    closeMenu: messages["header.closeMenu"],
    menu: messages["common.menu"],
    signOut: messages["common.signOut"],
  };

  const baseUrl = await getBaseUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "GovernmentOrganization",
    name: messages["site.name"],
    slogan: messages["site.tagline"],
    url: `${baseUrl}/${locale}`,
    image: `${baseUrl}${SITE.officePhoto}`,
    address: {
      "@type": "PostalAddress",
      addressCountry: "RW",
      addressLocality: "Nyakiliba",
      addressRegion: "Rubavu",
    },
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(settings.contactPhoneInternational || settings.contactPhone
      ? { telephone: settings.contactPhoneInternational || settings.contactPhone }
      : {}),
    ...(settings.hours.en ? { openingHours: settings.hours.en } : {}),
    ...(activeSocialLinks(settings.social).length > 0
      ? { sameAs: activeSocialLinks(settings.social).map((link) => link.url) }
      : {}),
  };

  return (
    <html lang={htmlLang[locale]}>
      <body className="min-h-screen bg-white">
        <a href="#main-content" className="sr-only-focusable sr-only">
          {messages["header.skip"]}
        </a>
        <SiteHeader
          locale={locale}
          labels={labels}
          user={user ? { name: user.name, role: user.role } : null}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <main id="main-content">{children}</main>
        <SiteFooter
          locale={locale}
          messages={messages}
          email={settings.contactEmail}
          phone={settings.contactPhone}
          phoneInternational={settings.contactPhoneInternational}
          social={settings.social}
          hours={settings.hours[locale]}
          address={settings.address[locale]}
          lastUpdated={settings.lastUpdated}
        />
        <BackToTop label={messages["common.backToTop"]} />
      </body>
    </html>
  );
}
