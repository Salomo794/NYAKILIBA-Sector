import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { locales } from "@/i18n/config";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const staticPaths = [
  "",
  "/about",
  "/leadership",
  "/services",
  "/news",
  "/events",
  "/gallery",
  "/contacts",
  "/contact",
  "/request-service",
  "/track-request",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    for (const locale of locales) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: now,
        changeFrequency: path === "" || path === "/news" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries(locales.map((item) => [item, `${baseUrl}/${item}${path}`])),
        },
      });
    }
  }

  if (!process.env.DATABASE_URL) {
    return entries;
  }

  try {
    const news = await prisma.news.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 500,
    });
    for (const item of news) {
      for (const locale of locales) {
        entries.push({
          url: `${baseUrl}/${locale}/news/${item.slug}`,
          lastModified: item.updatedAt,
          changeFrequency: "monthly",
          priority: 0.6,
          alternates: {
            languages: Object.fromEntries(
              locales.map((value) => [value, `${baseUrl}/${value}/news/${item.slug}`]),
            ),
          },
        });
      }
    }
  } catch {
    // Database unavailable while generating the sitemap; keep static routes.
  }

  return entries;
}
