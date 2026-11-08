import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-inter" });
import { isLocale, locales, htmlLang, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { BackToTop } from "@/components/site/back-to-top";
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

  return (
    <html lang={htmlLang[locale]} className={inter.variable}>
      <body className="min-h-screen bg-white font-sans">
        <a href="#main-content" className="sr-only-focusable sr-only">
          {messages["header.skip"]}
        </a>
        <SiteHeader
          locale={locale}
          labels={labels}
          user={user ? { name: user.name, role: user.role } : null}
        />
        <main id="main-content">{children}</main>
        <SiteFooter
          locale={locale}
          messages={messages}
          email={settings.contactEmail}
          phone={settings.contactPhone}
          hours={settings.hours[locale]}
          address={settings.address[locale]}
          lastUpdated={settings.lastUpdated}
        />
        <BackToTop label={messages["common.backToTop"]} />
      </body>
    </html>
  );
}
