import { headers } from "next/headers";

/**
 * Absolute base URL of the current deployment.
 *
 * Uses NEXT_PUBLIC_SITE_URL when it is configured, otherwise derives the URL from
 * the incoming request so canonical links, Open Graph URLs and the sitemap stay
 * correct on whatever domain the site is served from.
 */
export async function getBaseUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;

  try {
    const headerList = await headers();
    const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
    if (host) {
      const forwardedProto = headerList.get("x-forwarded-proto");
      const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
      const proto = forwardedProto ?? (isLocal ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // headers() is only available while handling a request.
  }

  return "http://localhost:3000";
}
