import type { Locale } from "@/i18n/config";
import { intlLocale } from "@/i18n/config";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

type LocalizedRecord = Record<string, unknown>;

export function localized(record: LocalizedRecord, base: string, locale: Locale): string {
  const suffix = locale.charAt(0).toUpperCase() + locale.slice(1);
  const value = record[`${base}${suffix}`] ?? record[`${base}En`] ?? "";
  return typeof value === "string" ? value : "";
}

export function formatDate(
  date: Date | string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "";
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: "Africa/Kigali",
    ...options,
  }).format(value);
}

export function formatDateTime(date: Date | string, locale: Locale): string {
  return formatDate(date, locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toDateTimeLocal(date: Date | string | null | undefined): string {
  if (!date) return "";
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(
    value.getHours(),
  )}:${pad(value.getMinutes())}`;
}

export function splitLines(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function splitParagraphs(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function truncate(value: string, maxLength = 160): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

export function isSafeImageUrl(value: string): boolean {
  return value.startsWith("/") || /^https:\/\//.test(value);
}

export function absoluteUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function uniqueTrackingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `NYK-${code}`;
}

export function pageRange(page: number, pageCount: number): Array<number | "ellipsis"> {
  const pages = new Set<number>();
  pages.add(1);
  pages.add(pageCount);
  for (let value = page - 1; value <= page + 1; value += 1) {
    if (value >= 1 && value <= pageCount) pages.add(value);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const current = sorted[i];
    if (current === undefined) continue;
    const previous = sorted[i - 1];
    if (previous !== undefined && current - previous > 1) result.push("ellipsis");
    result.push(current);
  }
  return result;
}
