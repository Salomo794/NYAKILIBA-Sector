import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { SITE } from "@/lib/site";
import { getBaseUrl } from "@/lib/base-url";

const ogLocale: Record<Locale, string> = {
  rw: "rw_RW",
  en: "en_US",
  fr: "fr_FR",
};

export async function buildMetadata(options: {
  locale: Locale;
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}): Promise<Metadata> {
  const { locale, title, description, path = "", noIndex = false } = options;
  const messages = getMessages(locale);
  const siteName = messages["site.name"];
  const siteDescription = description ?? messages["home.welcomeText"];
  const fullTitle = title ? `${title} | ${siteName}` : `${siteName} | ${messages["site.tagline"]}`;
  const baseUrl = await getBaseUrl();
  const canonicalPath = `/${locale}${path}`;

  return {
    metadataBase: new URL(baseUrl),
    title: { absolute: fullTitle },
    description: siteDescription,
    alternates: {
      canonical: canonicalPath,
      languages: {
        rw: `/rw${path}`,
        en: `/en${path}`,
        fr: `/fr${path}`,
        "x-default": `/rw${path}`,
      },
    },
    openGraph: {
      type: "website",
      siteName,
      locale: ogLocale[locale],
      title: fullTitle,
      description: siteDescription,
      url: canonicalPath,
      images: [
        {
          url: SITE.officePhoto,
          width: SITE.officePhotoWidth,
          height: SITE.officePhotoHeight,
          alt: SITE.officePhotoAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: siteDescription,
      images: [SITE.officePhoto],
    },
    icons: {
      icon: "/favicon.svg",
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
