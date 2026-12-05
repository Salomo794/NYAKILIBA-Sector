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
    <article id={`service-${service.slug}`} className="card scroll-mt-24 p-6">
      <h3 className="text-xl font-extrabold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>

      {steps.length > 0 ? (
        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            {labels.howItWorks}
          </h4>
          <ol className="mt-3 space-y-2">
            {steps.map((step, index) => (
              <li key={`${service.id}-${index}`} className="flex gap-3 text-sm text-slate-700">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {service.formUrl ? (
          <a href={service.formUrl} className="btn-outline" download>
            {formLabel}
            <span aria-hidden="true">↓</span>
          </a>
        ) : (
          <p className="text-xs text-slate-500">{labels.noForm}</p>
        )}
        <Link
          href={`/${locale}/request-service?service=${encodeURIComponent(service.slug)}`}
          className="btn-primary"
        >
          {labels.requestService}
        </Link>
      </div>
    </article>
  );
}
