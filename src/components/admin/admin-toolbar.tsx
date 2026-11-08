import Link from "next/link";

export function AdminSearchForm({
  action,
  defaultValue,
  placeholder,
  label,
  filterName,
  filterValue,
  filterOptions,
  filterLabel,
}: {
  action: string;
  defaultValue?: string;
  placeholder: string;
  label: string;
  filterName?: string;
  filterValue?: string;
  filterOptions?: Array<{ value: string; label: string }>;
  filterLabel?: string;
}) {
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <label htmlFor="admin-search" className="sr-only">
        {label}
      </label>
      <input
        id="admin-search"
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="input max-w-xs py-2 text-sm"
      />
      {filterName && filterOptions ? (
        <>
          <label htmlFor="admin-filter" className="sr-only">
            {filterLabel}
          </label>
          <select
            id="admin-filter"
            name={filterName}
            defaultValue={filterValue ?? ""}
            className="select max-w-[12rem] py-2 text-sm"
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </>
      ) : null}
      <button type="submit" className="btn-outline px-4 py-2 text-xs">
        {label}
      </button>
    </form>
  );
}

export function AdminPagination({
  basePath,
  page,
  pageCount,
  params,
  pageLabel,
  ofLabel,
}: {
  basePath: string;
  page: number;
  pageCount: number;
  params: Record<string, string | undefined>;
  pageLabel: string;
  ofLabel: string;
}) {
  if (pageCount <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm">
      <p className="text-slate-500">
        {pageLabel} {page} {ofLabel} {pageCount}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="btn-outline px-3 py-1.5 text-xs">
            ←
          </Link>
        ) : null}
        {page < pageCount ? (
          <Link href={href(page + 1)} className="btn-outline px-3 py-1.5 text-xs">
            →
          </Link>
        ) : null}
      </div>
    </div>
  );
}
