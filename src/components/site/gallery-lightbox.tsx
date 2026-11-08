"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type LightboxItem = {
  id: string;
  url: string;
  alt: string;
  caption?: string;
};

export function GalleryLightbox({
  items,
  labels,
  columns = 3,
}: {
  items: LightboxItem[];
  labels: { enlarge: string; close: string; previous: string; next: string };
  columns?: 1 | 2 | 3 | 4;
}) {
  const [active, setActive] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    setActive(null);
    triggerRef.current?.focus();
  }, []);

  const move = useCallback(
    (direction: 1 | -1) => {
      setActive((current) => {
        if (current === null) return current;
        return (current + direction + items.length) % items.length;
      });
    },
    [items.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [active, close, move]);

  const columnClass =
    columns === 1
      ? "grid-cols-1"
      : columns === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : columns === 4
          ? "grid-cols-2 lg:grid-cols-4"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  const current = active !== null ? items[active] : null;

  return (
    <>
      <div className={cn("mt-6 grid gap-4", columnClass)}>
        {items.map((item, index) => (
          <figure
            key={item.id}
            id={`photo-${item.id}`}
            className="group scroll-mt-24 overflow-hidden rounded-2xl bg-white shadow-card"
          >
            <button
              type="button"
              className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-slate-100"
              aria-label={`${labels.enlarge}: ${item.alt}`}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActive(index);
              }}
            >
              <Image
                src={item.url}
                alt={item.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
            </button>
            {item.caption ? (
              <figcaption className="px-4 py-3 text-sm text-slate-700">{item.caption}</figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-[90] flex flex-col bg-black/90 p-4 sm:p-6"
          onClick={close}
        >
          <div className="flex items-center justify-between gap-3 text-white">
            <p className="text-sm font-semibold" aria-live="polite">
              {(active ?? 0) + 1} / {items.length}
            </p>
            <button
              ref={closeRef}
              type="button"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20"
              onClick={(event) => {
                event.stopPropagation();
                close();
              }}
            >
              {labels.close}
            </button>
          </div>

          <div
            className="relative mx-auto mt-3 min-h-0 w-full max-w-6xl flex-1"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={current.url}
              alt={current.alt}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>

          <div
            className="mx-auto mt-3 flex w-full max-w-4xl items-center justify-between gap-3"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="rounded-full bg-white/10 px-5 py-2 text-sm font-bold text-white hover:bg-white/20"
              onClick={() => move(-1)}
              aria-label={labels.previous}
            >
              <span aria-hidden="true">←</span> {labels.previous}
            </button>
            <p className="min-w-0 text-center text-sm text-slate-200">
              {current.caption ?? current.alt}
            </p>
            <button
              type="button"
              className="rounded-full bg-white/10 px-5 py-2 text-sm font-bold text-white hover:bg-white/20"
              onClick={() => move(1)}
              aria-label={labels.next}
            >
              {labels.next} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
