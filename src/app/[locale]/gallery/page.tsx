import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/dictionaries";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { getGalleryImages } from "@/lib/queries";
import { localized } from "@/lib/utils";
import { PageHero } from "@/components/site/page-hero";
import { GalleryLightbox } from "@/components/site/gallery-lightbox";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const messages = getMessages(locale);
  return buildMetadata({
    locale,
    title: messages["gallery.title"],
    description: messages["gallery.intro"],
    path: "/gallery",
  });
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const messages = getMessages(locale);
  const images = await getGalleryImages();

  const officeFromDb = images.find((image) => image.url === SITE.officePhoto);
  const officeItem = {
    id: officeFromDb?.id ?? "sector-office",
    url: SITE.officePhoto,
    alt: messages["site.officeAlt"],
    caption: messages["about.caption"],
  };

  const items = [
    officeItem,
    ...images
      .filter((image) => image.url !== SITE.officePhoto)
      .map((image) => ({
        id: image.id,
        url: image.url,
        alt: localized(image, "alt", locale),
        caption: localized(image, "caption", locale),
      })),
  ];

  return (
    <>
      <PageHero
        eyebrow={messages["nav.gallery"]}
        title={messages["gallery.title"]}
        lead={messages["gallery.intro"]}
      />

      <section className="section">
        <div className="container-page">
          <GalleryLightbox
            items={items}
            labels={{
              enlarge: messages["gallery.enlarge"],
              close: messages["gallery.close"],
              previous: messages["common.previous"],
              next: messages["common.next"],
            }}
          />
        </div>
      </section>
    </>
  );
}
