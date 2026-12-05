import Link from "next/link";
import { defaultLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";

export default function LocaleNotFound() {
  const messages = getMessages(defaultLocale);
  return (
    <section className="section">
      <div className="container-page max-w-xl text-center">
        <p className="text-7xl font-black text-brand-200">404</p>
        <h1 className="mt-2 text-3xl font-black text-ink">{messages["common.notFound"]}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {messages["common.notFoundText"]}
        </p>
        <Link href={`/${defaultLocale}`} className="btn-primary mt-6">
          {messages["common.goHome"]}
        </Link>
      </div>
    </section>
  );
}
