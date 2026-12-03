import type { Metadata } from "next";
import { href, locales, type Locale } from "@/i18n/config";
import { SITE_URL, media } from "./site";

type Extra = {
  /** Same-origin path or absolute URL of the Open Graph image. Defaults to the logo. */
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
};

/** Page metadata with canonical URL, hreflang (en-IN / hi-IN / x-default) and Open Graph. */
export function pageMeta(locale: Locale, path: string, title: string, description: string, extra: Extra = {}): Metadata {
  const url = `${SITE_URL}${href(locale, path)}`;
  const languages = Object.fromEntries(locales.map((l) => [l === "hi" ? "hi-IN" : "en-IN", `${SITE_URL}${href(l, path)}`]));
  const image = extra.image ?? media.logo;
  const desc = description.length > 200 ? `${description.slice(0, 197)}…` : description;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: desc,
    alternates: { canonical: url, languages: { ...languages, "x-default": `${SITE_URL}${href("en", path)}` } },
    openGraph: {
      type: extra.type ?? "website",
      url,
      title,
      description: desc,
      siteName: "SGFI — Student Games Federation of India",
      locale: locale === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: locale === "hi" ? "en_IN" : "hi_IN",
      images: [{ url: image }],
      ...(extra.publishedTime ? { publishedTime: extra.publishedTime } : {}),
    },
    twitter: { card: extra.image ? "summary_large_image" : "summary", title, description: desc },
  };
}
