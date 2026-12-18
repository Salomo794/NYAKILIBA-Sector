import { NextResponse, type NextRequest } from "next/server";
import { isLocale, defaultLocale } from "@/i18n/config";
import { verifySessionToken } from "@/lib/auth/token";
import { CSRF_COOKIE, CSRF_HEADER, SESSION_COOKIE } from "@/lib/auth/secret";

function newCsrfToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function setCsrfCookie(response: NextResponse, token: string): NextResponse {
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/manifest.webmanifest" ||
    /\.[^/]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const existingCsrf = request.cookies.get(CSRF_COOKIE)?.value;
  const csrfToken = existingCsrf ?? newCsrfToken();

  // Hand the token to this render through a request header. Redirecting to the
  // same path to plant the cookie loops forever for clients that do not keep
  // cookies (crawlers, link previews, uptime monitors) and delays every visit.
  const continueWithCsrf = () => {
    const headers = new Headers(request.headers);
    headers.set(CSRF_HEADER, csrfToken);
    const response = NextResponse.next({ request: { headers } });
    return existingCsrf ? response : setCsrfCookie(response, csrfToken);
  };

  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];

  if (!isLocale(first)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? `/${defaultLocale}` : `/${defaultLocale}${pathname}`;
    return setCsrfCookie(NextResponse.redirect(url), csrfToken);
  }

  const locale = first;

  const isAdminRoute = segments[1] === "admin";
  // /account/settings belongs to the signed-in account area. Guarding it in the
  // middleware gives signed-out visitors a real 307 redirect instead of a
  // streamed page-level redirect (HTTP 200 with a meta refresh).
  const isAccountSettings =
    segments[1] === "account" && segments[2] === "settings" && segments.length === 3;

  if (isAdminRoute || isAccountSettings) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/login`;
      url.search = `?next=${encodeURIComponent(pathname)}`;
      return setCsrfCookie(NextResponse.redirect(url), csrfToken);
    }

    if (isAdminRoute && session.role === "RESIDENT") {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/account`;
      url.search = "?error=forbidden";
      return setCsrfCookie(NextResponse.redirect(url), csrfToken);
    }
  }

  if (!existingCsrf) {
    return continueWithCsrf();
  }

  return continueWithCsrf();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images|uploads).*)"],
};
