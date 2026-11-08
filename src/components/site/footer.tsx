import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";

export function SiteFooter({
  locale,
  messages,
  email,
  phone,
  hours,
  address,
  lastUpdated,
}: {
  locale: Locale;
  messages: Messages;
  email: string;
  phone: string;
  hours: string;
  address: string;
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
    <footer className="mt-16 border-t border-white/5 bg-ink text-slate-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-sunshine-300 to-sunshine-400 text-lg font-black text-ink shadow-soft">
              N
            </span>
            <div>
              <p className="font-extrabold tracking-tight text-white">{messages["site.name"]}</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-sunshine-300">
                {messages["site.tagline"]}
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
            {messages["home.welcomeText"]}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
            {messages["footer.quickLinks"]}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={`/${locale}${link.href}`}
                  className="rounded text-slate-300 transition hover:text-sunshine-300 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
            {messages["footer.contact"]}
          </h2>
          <dl className="mt-4 space-y-3.5 text-sm">
            <div>
              <dt className="text-[0.68rem] font-semibold uppercase tracking-wide text-slate-500">
                {messages["contact.address"]}
              </dt>
              <dd className="mt-0.5 text-slate-300">{address}</dd>
            </div>
            <div>
              <dt className="text-[0.68rem] font-semibold uppercase tracking-wide text-slate-500">
                {messages["contact.officeEmail"]}
              </dt>
              <dd className="mt-0.5">
                {email ? (
                  <a
                    href={`mailto:${email}`}
                    className="text-slate-300 transition hover:text-sunshine-300 hover:underline"
                  >
                    {email}
                  </a>
                ) : (
                  <span className="text-slate-500">[Placeholder: email]</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[0.68rem] font-semibold uppercase tracking-wide text-slate-500">
                {messages["contact.call"]}
              </dt>
              <dd className="mt-0.5">
                {phone ? (
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="text-slate-300 transition hover:text-sunshine-300"
                  >
                    {phone}
                  </a>
                ) : (
                  <span className="text-slate-500">[Placeholder: phone]</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[0.68rem] font-semibold uppercase tracking-wide text-slate-500">
                {messages["footer.hours"]}
              </dt>
              <dd className="mt-0.5 text-slate-300">{hours}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/10">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {messages["site.name"]}. {messages["footer.rights"]}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {lastUpdated ? (
              <span>
                {messages["footer.updated"]}: {lastUpdated}
              </span>
            ) : null}
            <Link
              href={`/${locale}/login`}
              className="font-semibold text-slate-300 transition hover:text-sunshine-300"
            >
              {messages["footer.admin"]}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
