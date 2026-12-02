import type { Metadata } from "next";
import { href, locales, type Locale } from "@/i18n/config";
import { SITE_URL, media } from "./site";

/** Page metadata with canonical URL, hreflang alternates and Open Graph. */
export function pageMeta(locale: Locale, path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}${href(locale, path)}`;
  const languages = Object.fromEntries(locales.map((l) => [l === "hi" ? "hi-IN" : "en-IN", `${SITE_URL}${href(l, path)}`]));
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url, languages: { ...languages, "x-default": `${SITE_URL}${href("en", path)}` } },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "SGFI — Student Games Federation of India",
      locale: locale === "hi" ? "hi_IN" : "en_IN",
      images: [{ url: media.logo }],
    },
    twitter: { card: "summary", title, description },
  };
}
