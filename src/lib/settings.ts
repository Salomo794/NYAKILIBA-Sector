import { cache } from "react";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/config";

export type SiteSettings = {
  contactEmail: string;
  contactPhone: string;
  address: Record<Locale, string>;
  hours: Record<Locale, string>;
  mapUrl: string;
  stats: {
    population: string;
    cells: string;
    villages: string;
  };
  lastUpdated: string;
};

export const defaultSettings: SiteSettings = {
  contactEmail: "",
  contactPhone: "",
  address: {
    rw: "Ibiro by'Umurenge wa Nyakiliba",
    en: "Nyakiliba Sector office",
    fr: "Bureau du secteur de Nyakiliba",
  },
  hours: {
    rw: "[Placeholder: amasaha y'akazi]",
    en: "[Placeholder: office hours]",
    fr: "[Placeholder : heures d'ouverture]",
  },
  mapUrl: "",
  stats: { population: "-", cells: "-", villages: "-" },
  lastUpdated: "",
};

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
      lastUpdated: map.get("site.lastUpdated") ?? defaultSettings.lastUpdated,
    };
  } catch {
    return defaultSettings;
  }
});
