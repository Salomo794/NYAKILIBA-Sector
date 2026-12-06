import { activeSocialLinks, type SocialLinks, type SocialNetwork } from "@/lib/settings";

type Props = {
  social: SocialLinks;
  heading: string;
  labels: Record<SocialNetwork, string>;
  variant?: "footer" | "inline";
};

function Icon({ network }: { network: SocialNetwork }) {
  if (network === "instagram") {
    return (
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (network === "facebook") {
    return (
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="currentColor"
      >
        <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5H16.7V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.1H7.7v3h2.6V21h3.2Z" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="currentColor"
    >
      <path d="M17.5 3h3.1l-6.8 7.8L21.8 21h-6.2l-4.4-5.7L6.1 21H3l7.2-8.2L2.7 3H9l4.1 5.4L17.5 3Zm-1.1 16.1h1.7L7.4 4.8H5.6l10.8 14.3Z" />
    </svg>
  );
}

/**
 * "Follow us" links. Each network is rendered only when its URL is set,
 * and the whole block disappears when none are configured.
 */
export function FollowUs({ social, heading, labels, variant = "footer" }: Props) {
  const links = activeSocialLinks(social);
  if (links.length === 0) return null;

  const isFooter = variant === "footer";

  return (
    <div className={isFooter ? "mt-6" : ""}>
      <h2
        className={
          isFooter
            ? "text-[11px] font-bold uppercase tracking-[0.18em] text-white/60"
            : "text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500"
        }
      >
        {heading}
      </h2>
      <ul className="mt-3 flex flex-wrap items-center gap-2">
        {links.map(({ network, url }) => (
          <li key={network}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels[network]}
              title={labels[network]}
              className={[
                "inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                isFooter
                  ? "border-white/25 text-white/85 hover:border-gold-400 hover:text-white focus-visible:outline-gold-400"
                  : "border-slate-200 text-slate-600 hover:border-brand-700 hover:text-brand-700 focus-visible:outline-brand-600",
              ].join(" ")}
            >
              <Icon network={network} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
