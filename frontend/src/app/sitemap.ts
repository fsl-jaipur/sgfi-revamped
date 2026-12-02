import type { MetadataRoute } from "next";
import { href, locales } from "@/i18n/config";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const paths = ["/", "/about", "/leadership", "/state-associations", "/championships/spl", "/reviews", "/register", "/verify"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE_URL}${href(locale, path)}`,
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${href(l, path)}`])) },
    })),
  );
}
