import { cache } from "react";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/config";

export type SocialNetwork = "instagram" | "facebook" | "x";

export type SocialLinks = Record<SocialNetwork, string>;

export type SiteSettings = {
  contactEmail: string;
  contactPhone: string;
  contactPhoneInternational: string;
  address: Record<Locale, string>;
  hours: Record<Locale, string>;
  mapUrl: string;
  stats: {
    population: string;
    cells: string;
    villages: string;
  };
  social: SocialLinks;
  lastUpdated: string;
};

// Confirmed sector details. Office hours are intentionally written the same way in all
// three languages and carry no weekday names until the sector office confirms them.
const ADDRESS = "Nyakiliba, Rubavu (Rwanda)";
const HOURS = "8:00-18:00";

export const defaultSettings: SiteSettings = {
  contactEmail: "sanidavid914@gmail.com",
  contactPhone: "0787474591",
  contactPhoneInternational: "+250 787 474 591",
  address: { rw: ADDRESS, en: ADDRESS, fr: ADDRESS },
  hours: { rw: HOURS, en: HOURS, fr: HOURS },
  mapUrl: "",
  // Official figures are entered in the admin settings; empty means "not published yet".
  stats: { population: "", cells: "", villages: "" },
  social: {
    instagram: "https://www.instagram.com/sanidavid.dev/",
    facebook: "",
    x: "",
  },
  lastUpdated: "",
};

/** Builds a tel: link from a displayed phone number. */
export function telHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

/** True when a settings value is worth displaying (not empty, not a placeholder marker). */
export function hasValue(value: string | undefined | null): boolean {
  const trimmed = (value ?? "").trim();
  return trimmed !== "" && trimmed !== "-" && !trimmed.startsWith("[Placeholder");
}

/** Statistics in display order, with unset items removed. */
export function visibleStats(stats: SiteSettings["stats"]): Array<{
  key: keyof SiteSettings["stats"];
  value: string;
}> {
  return (["population", "cells", "villages"] as const)
    .filter((key) => hasValue(stats[key]))
    .map((key) => ({ key, value: stats[key].trim() }));
}

/** Social accounts that are set and are https links. Empty entries are never rendered. */
export function activeSocialLinks(social: SocialLinks): Array<{
  network: SocialNetwork;
  url: string;
}> {
  return (["instagram", "facebook", "x"] as const)
    .filter((network) => /^https:\/\/\S+$/i.test(social[network] ?? ""))
    .map((network) => ({ network, url: social[network] }));
}

function readMap(rows: Array<{ key: string; value: string }>): Map<string, string> {
  return new Map(rows.map((row) => [row.key, row.value]));
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await prisma.setting.findMany({ select: { key: true, value: true } });
    const map = readMap(rows);
    return {
      contactEmail: map.get("contact.email") ?? defaultSettings.contactEmail,
      contactPhone: map.get("contact.phone") ?? defaultSettings.contactPhone,
      contactPhoneInternational:
        map.get("contact.phoneInternational") ?? defaultSettings.contactPhoneInternational,
      address: {
        rw: map.get("contact.address.rw") ?? defaultSettings.address.rw,
        en: map.get("contact.address.en") ?? defaultSettings.address.en,
        fr: map.get("contact.address.fr") ?? defaultSettings.address.fr,
      },
      hours: {
        rw: map.get("contact.hours.rw") ?? defaultSettings.hours.rw,
        en: map.get("contact.hours.en") ?? defaultSettings.hours.en,
        fr: map.get("contact.hours.fr") ?? defaultSettings.hours.fr,
      },
      mapUrl: map.get("contact.mapUrl") ?? defaultSettings.mapUrl,
      stats: {
        population: map.get("stats.population") ?? defaultSettings.stats.population,
        cells: map.get("stats.cells") ?? defaultSettings.stats.cells,
        villages: map.get("stats.villages") ?? defaultSettings.stats.villages,
      },
      social: {
        instagram: map.get("social.instagram") ?? defaultSettings.social.instagram,
        facebook: map.get("social.facebook") ?? defaultSettings.social.facebook,
        x: map.get("social.x") ?? defaultSettings.social.x,
      },
      lastUpdated: map.get("site.lastUpdated") ?? defaultSettings.lastUpdated,
    };
  } catch {
    return defaultSettings;
  }
});
