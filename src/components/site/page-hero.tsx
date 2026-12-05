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
    <section className="relative overflow-hidden border-b border-brand-900/40 bg-brand-900 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_12%_-10%,rgba(220,171,47,0.18),transparent_45%),linear-gradient(120deg,rgba(22,38,60,0.9),rgba(29,51,80,0.75))]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold-400 via-gold-300 to-transparent"
      />
      <div className="container-page relative py-12 sm:py-16 lg:py-20">
        {eyebrow ? (
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-3 max-w-4xl text-[1.9rem] font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.9rem]">
          {title}
        </h1>
        {lead ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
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
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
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
    <div className="card mt-8 border-dashed p-10 text-center text-sm font-medium text-slate-500">
      {children}
    </div>
  );
}

export function PlaceholderBadge({ label = "Placeholder" }: { label?: string }) {
  return <span className="badge-yellow">{label}</span>;
}
