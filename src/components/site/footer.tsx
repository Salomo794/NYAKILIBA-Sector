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
    <footer className="mt-10 bg-ink text-slate-300">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-sunshine-400 text-lg font-black text-ink">
              N
            </span>
            <div>
              <p className="font-extrabold text-white">{messages["site.name"]}</p>
              <p className="text-xs italic text-sunshine-300">{messages["site.tagline"]}</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            {messages["home.welcomeText"]}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            {messages["footer.quickLinks"]}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={`/${locale}${link.href}`}
                  className="rounded text-slate-300 hover:text-sunshine-300 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">
            {messages["footer.contact"]}
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                {messages["contact.address"]}
              </dt>
              <dd className="text-slate-300">{address}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                {messages["contact.officeEmail"]}
              </dt>
              <dd>
                {email ? (
                  <a href={`mailto:${email}`} className="hover:text-sunshine-300 hover:underline">
                    {email}
                  </a>
                ) : (
                  <span className="text-slate-500">[Placeholder: email]</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                {messages["contact.call"]}
              </dt>
              <dd>
                {phone ? (
                  <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:text-sunshine-300">
                    {phone}
                  </a>
                ) : (
                  <span className="text-slate-500">[Placeholder: phone]</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">
                {messages["footer.hours"]}
              </dt>
              <dd className="text-slate-300">{hours}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10">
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
              className="font-semibold text-slate-300 hover:text-sunshine-300"
            >
              {messages["footer.admin"]}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
