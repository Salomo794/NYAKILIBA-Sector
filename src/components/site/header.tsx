"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { locales, localeShortNames, type Locale } from "@/i18n/config";

export type HeaderLabels = {
  skip: string;
  siteName: string;
  tagline: string;
  home: string;
  about: string;
  leadership: string;
  services: string;
  news: string;
  events: string;
  gallery: string;
  contact: string;
  contacts: string;
  account: string;
  settings: string;
  admin: string;
  login: string;
  searchLabel: string;
  searchPlaceholder: string;
  language: string;
  openMenu: string;
  closeMenu: string;
  menu: string;
  signOut: string;
};

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.6-3.6" />
    </svg>
  );
}

export function SiteHeader({
  locale,
  labels,
  user,
}: {
  locale: Locale;
  labels: HeaderLabels;
  user: { name: string; role: string } | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const links = [
    { href: "", label: labels.home },
    { href: "/about", label: labels.about },
    { href: "/leadership", label: labels.leadership },
    { href: "/services", label: labels.services },
    { href: "/news", label: labels.news },
    { href: "/events", label: labels.events },
    { href: "/gallery", label: labels.gallery },
    { href: "/contact", label: labels.contact },
  ];

  const accountHref =
    user && (user.role === "ADMIN" || user.role === "STAFF")
      ? `/${locale}/admin`
      : user
        ? `/${locale}/account`
        : `/${locale}/login`;
  const accountLabel =
    user && (user.role === "ADMIN" || user.role === "STAFF")
      ? labels.admin
      : user
        ? labels.account
        : labels.login;

  function isActive(href: string): boolean {
    const target = `/${locale}${href}`;
    if (href === "") return pathname === target;
    return pathname === target || pathname.startsWith(`${target}/`);
  }

  function changeLocale(next: string) {
    const rest = pathname.replace(new RegExp(`^/${locale}`), "");
    router.push(`/${next}${rest || ""}`);
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Utility strip: site identity and utility tools, in the manner of official portals */}
      <div className="hidden bg-ink xl:block">
        <div className="container-page flex h-9 items-center justify-between gap-6">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            {labels.tagline}
          </p>
          <div className="flex items-center gap-4">
            <form action={`/${locale}/search`} role="search" className="flex items-center gap-1.5">
              <label htmlFor="site-search" className="sr-only">
                {labels.searchLabel}
              </label>
              <div className="flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2 py-1 transition focus-within:border-gold-400/70">
                <SearchIcon className="h-3.5 w-3.5 text-slate-400" />
                <input
                  id="site-search"
                  type="search"
                  name="q"
                  placeholder={labels.searchPlaceholder}
                  className="w-32 bg-transparent text-[11px] text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-md px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-gold-300 transition hover:text-gold-200"
              >
                {labels.searchLabel}
              </button>
            </form>

            <span aria-hidden="true" className="h-4 w-px bg-white/15" />

            <label htmlFor="locale-switcher" className="sr-only">
              {labels.language}
            </label>
            <select
              id="locale-switcher"
              value={locale}
              onChange={(event) => changeLocale(event.target.value)}
              className="rounded-md border border-white/15 bg-ink px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-200 transition hover:border-white/30 focus:border-gold-400 focus:outline-none"
            >
              {locales.map((value) => (
                <option key={value} value={value}>
                  {localeShortNames[value]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="border-b border-slate-200 bg-white/95 shadow-soft backdrop-blur">
        <div className="container-page flex min-h-[4.5rem] items-center justify-between gap-4">
          <Link
            href={`/${locale}`}
            className="flex shrink-0 items-center gap-3 rounded-lg py-1"
            aria-label={labels.siteName}
          >
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-800 text-lg font-bold text-gold-300 ring-1 ring-inset ring-white/10">
              N
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-bold tracking-tight text-ink sm:text-base">
                {labels.siteName}
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                {labels.tagline}
              </span>
            </span>
          </Link>

          <nav className="hidden items-stretch gap-0.5 xl:flex" aria-label={labels.menu}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={`/${locale}${link.href}`}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative flex items-center rounded-md px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-brand-800",
                  "after:absolute after:inset-x-3 after:bottom-0 after:h-[2.5px] after:rounded-full after:bg-transparent",
                  isActive(link.href) && "text-brand-800 after:bg-gold-400",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            {user ? (
              <Link
                href={`/${locale}/account/settings`}
                className="link px-2 py-2 text-xs font-semibold"
              >
                {labels.settings}
              </Link>
            ) : null}
            <Link href={accountHref} className="btn-primary px-4 py-2 text-xs">
              {accountLabel}
            </Link>
          </div>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-slate-300 text-ink transition hover:border-slate-400 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? labels.closeMenu : labels.openMenu}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? labels.closeMenu : labels.openMenu}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          "border-b border-slate-200 bg-white shadow-soft xl:hidden",
          open ? "block" : "hidden",
        )}
      >
        <div className="container-page space-y-4 py-4">
          <form action={`/${locale}/search`} role="search" className="flex">
            <label htmlFor="mobile-search" className="sr-only">
              {labels.searchLabel}
            </label>
            <input
              id="mobile-search"
              type="search"
              name="q"
              placeholder={labels.searchPlaceholder}
              className="w-full rounded-l-lg border border-r-0 border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <button
              type="submit"
              className="rounded-r-lg border border-gold-500 bg-gold-400 px-4 py-2.5 text-sm font-semibold text-ink"
            >
              {labels.searchLabel}
            </button>
          </form>

          <nav className="grid gap-0.5" aria-label={labels.menu}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={`/${locale}${link.href}`}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg border-l-2 border-transparent px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50",
                  isActive(link.href) && "border-l-gold-400 bg-slate-50 text-brand-800",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={`/${locale}/contacts`}
              className="rounded-lg border-l-2 border-transparent px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {labels.contacts}
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
            <label htmlFor="mobile-locale" className="sr-only">
              {labels.language}
            </label>
            <select
              id="mobile-locale"
              value={locale}
              onChange={(event) => changeLocale(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
            >
              {locales.map((value) => (
                <option key={value} value={value}>
                  {localeShortNames[value]}
                </option>
              ))}
            </select>
            <Link href={accountHref} className="btn-primary px-4 py-2 text-sm">
              {accountLabel}
            </Link>
            {user ? (
              <>
                <Link
                  href={`/${locale}/account/settings`}
                  className="btn-outline px-4 py-2 text-sm"
                >
                  {labels.settings}
                </Link>
                <span className="text-xs font-semibold text-slate-500">{user.name}</span>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
