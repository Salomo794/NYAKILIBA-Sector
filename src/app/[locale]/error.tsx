"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const TEXT = {
  rw: {
    title: "Habaye ikibazo",
    text: "Ntitwabashije kwerekana iyi paji. Ongera ugerageze, cyangwa usubire ahabanza.",
    retry: "Ongera ugerageze",
    home: "Subira ahabanza",
  },
  en: {
    title: "Something went wrong",
    text: "We could not show this page. Please try again, or go back to the home page.",
    retry: "Try again",
    home: "Go to home page",
  },
  fr: {
    title: "Une erreur est survenue",
    text: "Nous n'avons pas pu afficher cette page. Réessayez ou retournez à l'accueil.",
    retry: "Réessayer",
    home: "Retour à l'accueil",
  },
} as const;

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale === "en" || params?.locale === "fr" ? params.locale : "rw";
  const t = TEXT[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section">
      <div className="container-page max-w-xl text-center">
        <p className="text-7xl font-black text-brand-200">!</p>
        <h1 className="mt-2 text-3xl font-black text-ink">{t.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{t.text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            {t.retry}
          </button>
          <Link href={`/${locale}`} className="btn-outline">
            {t.home}
          </Link>
        </div>
      </div>
    </section>
  );
}
