import Link from "next/link";
import type { Service } from "@prisma/client";
import type { Locale } from "@/i18n/config";
import { localized, splitLines } from "@/lib/utils";

export function ServiceCard({
  locale,
  service,
  labels,
}: {
  locale: Locale;
  service: Service;
  labels: {
    howItWorks: string;
    downloadForm: string;
    noForm: string;
    requestService: string;
  };
}) {
  const title = localized(service, "title", locale);
  const description = localized(service, "description", locale);
  const steps = splitLines(localized(service, "steps", locale));
  const formLabel = localized(service, "formLabel", locale) || labels.downloadForm;

  return (
    <article
      id={`service-${service.slug}`}
      className="card group flex h-full scroll-mt-24 flex-col p-6 transition duration-200 hover:-translate-y-0.5 sm:p-7"
    >
      <h3 className="text-xl font-extrabold tracking-tight text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>

      {steps.length > 0 ? (
        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
          <h4 className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-slate-500">
            {labels.howItWorks}
          </h4>
          <ol className="mt-3 space-y-2.5">
            {steps.map((step, index) => (
              <li key={`${service.id}-${index}`} className="flex gap-3 text-sm leading-6 text-slate-700">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-pink-600 to-pink-700 text-xs font-bold text-white shadow-sm">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
        {service.formUrl ? (
          <a href={service.formUrl} className="btn-outline text-xs" download>
            {formLabel}
            <span aria-hidden="true">↓</span>
          </a>
        ) : (
          <p className="text-xs leading-5 text-slate-500">{labels.noForm}</p>
        )}
        <Link
          href={`/${locale}/request-service?service=${encodeURIComponent(service.slug)}`}
          className="btn-primary text-xs"
        >
          {labels.requestService}
        </Link>
      </div>
    </article>
  );
}
