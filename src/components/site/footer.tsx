import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { telHref, type SocialLinks } from "@/lib/settings";
import { FollowUs } from "@/components/site/follow-us";

export function SiteFooter({
  locale,
  messages,
  email,
  phone,
  phoneInternational,
  hours,
  address,
  social,
  lastUpdated,
}: {
  locale: Locale;
  messages: Messages;
  email: string;
  phone: string;
  phoneInternational: string;
  hours: string;
  address: string;
  social: SocialLinks;
  lastUpdated: string;
}) {
  const year = new Date().getFullYear();

  const quickLinks = [
    { href: "/about", label: messages["nav.about"] },
    { href: "/leadership", label: messages["nav.leadership"] },
    { href: "/services", label: messages["nav.services"] },
    { href: "/news", label: messages["nav.news"] },
    { href: "/events", label: messages["nav.events"] },
    { href: "/gallery", label: messages["nav.gallery"] },
    { href: "/contacts", label: messages["nav.contacts"] },
    { href: "/contact", label: messages["nav.contact"] },
  ];

  return (
    <footer className="mt-16 bg-ink text-slate-300">
      <div className="h-1 bg-gradient-to-r from-gold-400 via-gold-300 to-brand-500" />
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-white/5 text-lg font-bold text-gold-300 ring-1 ring-inset ring-white/10">
              N
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-white">{messages["site.name"]}</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-300">
                {messages["site.tagline"]}
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
            {messages["home.welcomeText"]}
          </p>
          <FollowUs
            social={social}
            heading={messages["social.followUs"]}
            labels={{
              instagram: messages["social.followOnInstagram"],
              facebook: messages["social.followOnFacebook"],
              x: messages["social.followOnX"],
            }}
          />
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
            {messages["footer.quickLinks"]}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-1 lg:grid-cols-2">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={`/${locale}${link.href}`}
                  className="rounded text-slate-400 transition hover:text-white hover:underline hover:underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
            {messages["footer.contact"]}
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {messages["contact.address"]}
              </dt>
              <dd className="mt-1 leading-relaxed text-slate-300">{address}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {messages["contact.officeEmail"]}
              </dt>
              <dd className="mt-1">
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="text-slate-300 transition hover:text-white hover:underline hover:underline-offset-4"
                  >
                    {email}
                  </a>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {messages["contact.call"]}
              </dt>
              <dd className="mt-1">
                {phone ? (
                  <a
                    href={telHref(phone)}
                    className="text-slate-300 transition hover:text-white"
                  >
                    {phone}
                  </a>
                ) : null}
                {phoneInternational ? (
                  <a
                    href={telHref(phoneInternational)}
                    className="mt-1 block text-slate-400 transition hover:text-white"
                  >
                    {phoneInternational}
                  </a>
                ) : null}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
            {messages["footer.hours"]}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">{hours}</p>
          <div className="mt-6 space-y-2 text-sm">
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center gap-1.5 font-semibold text-gold-300 transition hover:text-gold-200"
            >
              {messages["nav.contact"]}
              <span aria-hidden="true">→</span>
            </Link>
            <br />
            <Link
              href={`/${locale}/track-request`}
              className="inline-flex items-center gap-1.5 font-semibold text-gold-300 transition hover:text-gold-200"
            >
              {messages["account.trackTitle"]}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {messages["site.name"]}. {messages["footer.rights"]}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {lastUpdated ? (
              <span className="tabular-nums">
                {messages["footer.updated"]}: {lastUpdated}
              </span>
            ) : null}
            <Link
              href={`/${locale}/login`}
              className="font-semibold text-slate-400 transition hover:text-white"
            >
              {messages["footer.admin"]}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
