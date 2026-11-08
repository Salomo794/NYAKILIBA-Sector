import { defaultLocale, type Locale } from "./config";
import en, { type Messages } from "./messages/en";
import rw from "./messages/rw";
import fr from "./messages/fr";

const translations: Record<Locale, Partial<Messages>> = { rw, en, fr };

export function getMessages(locale: Locale): Messages {
  if (locale === defaultLocale) {
    return { ...en, ...translations[locale] };
  }
  return { ...en, ...translations[locale] };
}

export type { Messages };

export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}
