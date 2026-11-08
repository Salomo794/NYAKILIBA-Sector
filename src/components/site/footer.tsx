import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { SITE } from "@/lib/site";

function SocialIcon({ name }: { name: "facebook" | "instagram" | "whatsapp" | "x" }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true as const };
  if (name === "facebook")
    return (
      <svg {...common}>
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
      </svg>
    );
  if (name === "instagram")
    return (
      <svg {...common}>
        <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5A5.5 5.5 0 1 1 6.5 13 5.5 5.5 0 0 1 12 7.5Zm0 2A3.5 3.5 0 1 0 15.5 13 3.5 3.5 0 0 0 12 9.5ZM18 6.25a1.25 1.25 0 1 1-1.25 1.25A1.25 1.25 0 0 1 18 6.25Z" />
      </svg>
    );
  if (name === "whatsapp")
    return (
      <svg {...common}>
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.88-9.9 9.88Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M18.244 2H21.6l-7.33 8.38L22.89 22h-6.75l-5.29-6.91L4.8 22H1.44l7.84-8.96L1.11 2h6.92l4.78 6.32L18.244 2Zm-1.18 17.97h1.86L7.02 3.92H5.03l12.034 16.05Z" />
    </svg>
  );
}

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

  const social = [
    { key: "facebook" as const, href: SITE.social.facebook, label: "Facebook" },
    { key: "instagram" as const, href: SITE.social.instagram, label: "Instagram" },
    { key: "whatsapp" as const, href: SITE.social.whatsapp, label: "WhatsApp" },
    { key: "x" as const, href: SITE.social.x, label: "X" },
  ].filter((item) => item.href && item.href !== "https://wa.me/");

  const leaderLinks = SITE.leaderLinks.filter((item) => item.href && item.label);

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
          {social.length > 0 ? (
            <div className="mt-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                {messages["footer.followUs"]}
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {social.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-sunshine-300/40 hover:bg-white/10 hover:text-sunshine-300"
                  >
                    <SocialIcon name={item.key} />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
          {leaderLinks.length > 0 ? (
            <div className="mt-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                {messages["footer.leaderLinks"]}
              </h2>
              <ul className="mt-2.5 space-y-1.5 text-sm">
                {leaderLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-sunshine-300 hover:underline"
                    >
                      <span className="truncate">{link.label}</span>
                      <span aria-hidden="true" className="text-slate-500">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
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
