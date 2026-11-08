import type { Event } from "@prisma/client";
import type { Locale } from "@/i18n/config";
import { formatDateTime, localized } from "@/lib/utils";

export function EventList({
  locale,
  events,
  labels,
}: {
  locale: Locale;
  events: Event[];
  labels: { location: string; starts: string; ends: string };
}) {
  return (
    <ul className="mt-8 grid gap-4">
      {events.map((event) => {
        const title = localized(event, "title", locale);
        const description = localized(event, "description", locale);
        const location = localized(event, "location", locale);
        return (
          <li
            key={event.id}
            id={`event-${event.slug}`}
            className="card group flex flex-col gap-4 border-l-4 border-l-sunshine-400 p-5 transition duration-200 hover:-translate-y-px sm:flex-row sm:items-start sm:p-6"
          >
            <div className="flex shrink-0 flex-row gap-3 sm:w-48 sm:flex-col sm:border-r sm:border-slate-100 sm:pr-5">
              <p className="text-sm font-extrabold tracking-tight text-pink-700">
                {formatDateTime(event.startsAt, locale)}
              </p>
              {event.endsAt ? (
                <p className="text-xs leading-5 text-slate-500">
                  {labels.ends}: {formatDateTime(event.endsAt, locale)}
                </p>
              ) : null}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold tracking-tight text-ink">{title}</h3>
              <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-wide text-slate-500">
                {labels.location}: {location}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
