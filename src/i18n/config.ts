export const locales = ["rw", "en", "fr"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "rw";

export const localeNames: Record<Locale, string> = {
  rw: "Kinyarwanda",
  en: "English",
  fr: "Français",
};

export const localeShortNames: Record<Locale, string> = {
  rw: "RW",
  en: "EN",
  fr: "FR",
};

export const htmlLang: Record<Locale, string> = {
  rw: "rw-RW",
  en: "en",
  fr: "fr",
};

export const intlLocale: Record<Locale, string> = {
  rw: "rw-RW",
  en: "en-GB",
  fr: "fr-FR",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}
