import Link from "next/link";

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-slate-900 via-ink to-slate-900 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_10%,rgba(212,63,118,0.38),transparent_42%),radial-gradient(ellipse_at_88%_0%,rgba(242,194,48,0.22),transparent_38%),linear-gradient(to_bottom,transparent,rgba(15,23,42,0.35))]"
      />
      <div className="container-page relative py-14 sm:py-16 lg:py-20">
        {eyebrow ? (
          <p className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-sunshine-200">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {lead ? (
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            {lead}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="section-title">{title}</h2>
        {lead ? <p className="section-lead">{lead}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className="btn-outline shrink-0">
          {action.label}
          <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="card mt-6 p-8 text-center text-sm font-semibold text-slate-500">{children}</div>
  );
}

export function PlaceholderBadge({ label = "Placeholder" }: { label?: string }) {
  return <span className="badge-yellow">{label}</span>;
}
