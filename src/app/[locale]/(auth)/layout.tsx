import type { ReactNode } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { SITE } from "@/lib/site";

export default async function AuthLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);

  return (
    <section className="section">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2">
        <aside className="relative hidden overflow-hidden rounded-3xl bg-ink text-white lg:block">
          <Image
            src={SITE.officePhoto}
            alt={messages["site.officeAlt"]}
            width={500}
            height={381}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="h-72 w-full object-cover"
            priority
          />
          <div className="p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunshine-300">
              {SITE.name}
            </p>
            <h2 className="mt-3 text-2xl font-black">{messages["site.tagline"]}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {messages["account.intro"]}
            </p>
          </div>
        </aside>

        <div className="mx-auto w-full max-w-md">{children}</div>
      </div>
    </section>
  );
}
