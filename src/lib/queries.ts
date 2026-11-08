import type { ContactNumber, Event, GalleryImage, Leader, News, Service } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Locale } from "@/i18n/config";
import { localized } from "@/lib/utils";

async function safe<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error("[db] query failed", error instanceof Error ? error.message : error);
    return fallback;
  }
}

export function getLatestNews(limit = 3): Promise<News[]> {
  return safe(
    () =>
      prisma.news.findMany({
        where: { published: true },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: limit,
      }),
    [],
  );
}

export function getNewsBySlug(slug: string): Promise<News | null> {
  return safe(() => prisma.news.findFirst({ where: { slug, published: true } }), null);
}

export function getRelatedNews(slug: string, limit = 3): Promise<News[]> {
  return safe(
    () =>
      prisma.news.findMany({
        where: { published: true, slug: { not: slug } },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: limit,
      }),
    [],
  );
}

export function getUpcomingEvents(limit = 4): Promise<Event[]> {
  return safe(
    () =>
      prisma.event.findMany({
        where: { published: true, startsAt: { gte: new Date(Date.now() - 12 * 60 * 60 * 1000) } },
        orderBy: { startsAt: "asc" },
        take: limit,
      }),
    [],
  );
}

export function getPastEvents(limit = 6): Promise<Event[]> {
  return safe(
    () =>
      prisma.event.findMany({
        where: { published: true, startsAt: { lt: new Date(Date.now() - 12 * 60 * 60 * 1000) } },
        orderBy: { startsAt: "desc" },
        take: limit,
      }),
    [],
  );
}

export function getAllEvents(): Promise<Event[]> {
  return safe(
    () =>
      prisma.event.findMany({
        where: { published: true },
        orderBy: { startsAt: "asc" },
      }),
    [],
  );
}

export function getPublishedServices(): Promise<Service[]> {
  return safe(
    () =>
      prisma.service.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    [],
  );
}

export function getGalleryImages(): Promise<GalleryImage[]> {
  return safe(
    () =>
      prisma.galleryImage.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    [],
  );
}

export function getLeaders(): Promise<Leader[]> {
  return safe(
    () =>
      prisma.leader.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    [],
  );
}

export function getContactNumbers(): Promise<ContactNumber[]> {
  return safe(
    () =>
      prisma.contactNumber.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    [],
  );
}

export type SearchResult = {
  id: string;
  type: "news" | "event" | "service" | "leader" | "gallery";
  title: string;
  excerpt: string;
  href: string;
};

export async function searchContent(query: string, locale: Locale): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];
  const contains = { contains: q, mode: "insensitive" as const };
  const or = (...fields: string[]) =>
    fields.map((field) => ({ [field]: contains })) as Array<Record<string, unknown>>;

  return safe(async () => {
    const [news, events, services, leaders, gallery] = await Promise.all([
      prisma.news.findMany({
        where: {
          published: true,
          OR: or(
            "titleEn",
            "titleRw",
            "titleFr",
            "excerptEn",
            "excerptRw",
            "excerptFr",
            "bodyEn",
            "bodyRw",
            "bodyFr",
          ),
        },
        take: 6,
        orderBy: { createdAt: "desc" },
      }),
      prisma.event.findMany({
        where: {
          published: true,
          OR: or(
            "titleEn",
            "titleRw",
            "titleFr",
            "descriptionEn",
            "descriptionRw",
            "descriptionFr",
            "locationEn",
            "locationRw",
            "locationFr",
          ),
        },
        take: 6,
        orderBy: { startsAt: "asc" },
      }),
      prisma.service.findMany({
        where: {
          published: true,
          OR: or(
            "titleEn",
            "titleRw",
            "titleFr",
            "descriptionEn",
            "descriptionRw",
            "descriptionFr",
            "stepsEn",
            "stepsRw",
            "stepsFr",
          ),
        },
        take: 6,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.leader.findMany({
        where: {
          published: true,
          OR: or("name", "roleEn", "roleRw", "roleFr", "bioEn", "bioRw", "bioFr"),
        },
        take: 6,
        orderBy: { sortOrder: "asc" },
      }),
      prisma.galleryImage.findMany({
        where: {
          published: true,
          OR: or("altEn", "altRw", "altFr", "captionEn", "captionRw", "captionFr"),
        },
        take: 6,
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    const results: SearchResult[] = [];

    for (const item of news) {
      results.push({
        id: `news-${item.id}`,
        type: "news",
        title: localized(item, "title", locale),
        excerpt: localized(item, "excerpt", locale),
        href: `/${locale}/news/${item.slug}`,
      });
    }
    for (const item of events) {
      results.push({
        id: `event-${item.id}`,
        type: "event",
        title: localized(item, "title", locale),
        excerpt: localized(item, "description", locale),
        href: `/${locale}/events#event-${item.slug}`,
      });
    }
    for (const item of services) {
      results.push({
        id: `service-${item.id}`,
        type: "service",
        title: localized(item, "title", locale),
        excerpt: localized(item, "description", locale),
        href: `/${locale}/services#service-${item.slug}`,
      });
    }
    for (const item of leaders) {
      results.push({
        id: `leader-${item.id}`,
        type: "leader",
        title: item.name,
        excerpt: localized(item, "role", locale),
        href: `/${locale}/leadership#leader-${item.id}`,
      });
    }
    for (const item of gallery) {
      results.push({
        id: `gallery-${item.id}`,
        type: "gallery",
        title: localized(item, "caption", locale) || localized(item, "alt", locale),
        excerpt: localized(item, "alt", locale),
        href: `/${locale}/gallery#photo-${item.id}`,
      });
    }

    return results;
  }, []);
}
