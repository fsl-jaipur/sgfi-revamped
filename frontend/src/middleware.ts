import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

/** Pick /hi/ when the browser prefers Hindi over English, otherwise /en/. */
function preferredLocale(header: string | null): Locale {
  if (!header) return defaultLocale;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { lang: tag.split("-")[0], q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((x) => x.q > 0)
    .sort((a, b) => b.q - a.q);
  const hit = ranked.find((x) => isLocale(x.lang));
  return hit ? (hit.lang as Locale) : defaultLocale;
}

// Every public page lives under /en/ or /hi/. A request without a locale
// prefix ("/" or "/about/") is sent to the visitor's language with a 307:
// temporary, because the answer depends on the Accept-Language header.
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) return NextResponse.next();

  const locale = preferredLocale(request.headers.get("accept-language"));
  const rest = pathname === "/" ? "/" : pathname.endsWith("/") ? pathname : `${pathname}/`;
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${rest}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language");
  return res;
}

export const config = {
  // Skip Next internals, the CMS (admin + API), static files and metadata routes.
  matcher: ["/((?!_next|api|admin|images|favicon\\.ico|robots\\.txt|sitemap\\.xml|.*\\.[a-zA-Z0-9]+$).*)"],
};
