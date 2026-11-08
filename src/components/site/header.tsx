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
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="container-page flex min-h-[4.25rem] items-center justify-between gap-3">
        <Link
          href={`/${locale}`}
          className="flex min-w-0 shrink-0 items-center gap-3 rounded-xl py-1.5 transition hover:opacity-90"
          aria-label={labels.siteName}
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-pink-700 to-pink-800 text-lg font-black text-sunshine-300 shadow-soft ring-1 ring-inset ring-white/10">
            N
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-tight text-ink sm:text-base">
              {labels.siteName}
            </span>
            <span className="block truncate text-[11px] font-semibold uppercase tracking-wide text-pink-700">
              {labels.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label={labels.menu}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={`/${locale}${link.href}`}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-100/80 hover:text-ink",
                isActive(link.href) && "bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-100",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <form action={`/${locale}/search`} role="search" className="flex items-center">
            <label htmlFor="site-search" className="sr-only">
              {labels.searchLabel}
            </label>
            <input
              id="site-search"
              type="search"
              name="q"
              placeholder={labels.searchPlaceholder}
              className="h-9 w-40 rounded-l-full border border-r-0 border-slate-200 bg-slate-50/70 px-3.5 text-xs text-ink placeholder:text-slate-400 transition focus:border-pink-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-100"
            />
            <button
              type="submit"
              aria-label={labels.searchLabel}
              className="grid h-9 w-10 place-items-center rounded-r-full border border-slate-200 bg-white text-slate-600 transition hover:border-pink-200 hover:bg-pink-50/50 hover:text-pink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-100"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </button>
          </form>

          <label htmlFor="locale-switcher" className="sr-only">
            {labels.language}
          </label>
          <div className="relative">
            <select
              id="locale-switcher"
              value={locale}
              onChange={(event) => changeLocale(event.target.value)}
              aria-label={labels.language}
              className="h-9 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-3 pr-8 text-xs font-semibold text-slate-700 transition focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-100"
            >
              {locales.map((value) => (
                <option key={value} value={value}>
                  {localeShortNames[value]}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="currentColor">
              <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
            </svg>
          </div>

          <Link href={accountHref} className="btn-dark h-9 whitespace-nowrap px-4 text-xs shadow-sm">
            {accountLabel}
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 xl:hidden"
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

      <div
        id="mobile-nav"
        className={cn(
          "border-t border-slate-200/80 bg-white/95 backdrop-blur xl:hidden",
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
              className="w-full rounded-l-xl border border-r-0 border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-pink-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-100"
            />
            <button
              type="submit"
              aria-label={labels.searchLabel}
              className="grid w-12 place-items-center rounded-r-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-pink-50/50 hover:text-pink-700"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </button>
          </form>

          <nav className="grid gap-1" aria-label={labels.menu}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={`/${locale}${link.href}`}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100",
                  isActive(link.href) && "bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-100",
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={`/${locale}/contacts`}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              {labels.contacts}
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <label htmlFor="mobile-locale" className="sr-only">
              {labels.language}
            </label>
            <select
              id="mobile-locale"
              value={locale}
              onChange={(event) => changeLocale(event.target.value)}
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
            >
              {locales.map((value) => (
                <option key={value} value={value}>
                  {localeShortNames[value]}
                </option>
              ))}
            </select>
            <Link href={accountHref} className="btn-dark px-4 py-2 text-sm">
              {accountLabel}
            </Link>
            {user ? <span className="text-xs font-semibold text-slate-500">{user.name}</span> : null}
          </div>
        </div>
      </div>
    </header>
  );
}
