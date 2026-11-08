import Link from "next/link";

export function AdminPageHeader({
  title,
  intro,
  actionHref,
  actionLabel,
}: {
  title: string;
  intro?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-ink">{title}</h1>
        {intro ? <p className="mt-1 max-w-2xl text-sm text-slate-600">{intro}</p> : null}
      </div>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className="btn-primary">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function AdminTableShell({
  children,
  search,
  filter,
}: {
  children: React.ReactNode;
  search?: React.ReactNode;
  filter?: React.ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      {search || filter ? (
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
          {search}
          {filter}
        </div>
      ) : null}
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}
