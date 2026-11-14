export default function LocaleLoading() {
  return (
    <div role="status" aria-live="polite" className="section">
      <span className="sr-only">Loading…</span>
      <div className="container-page animate-pulse space-y-6" aria-hidden="true">
        <div className="h-8 w-1/3 rounded-lg bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="card overflow-hidden">
              <div className="aspect-[16/10] bg-slate-100" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-1/3 rounded bg-slate-100" />
                <div className="h-5 w-4/5 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
