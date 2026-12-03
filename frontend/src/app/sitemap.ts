import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { href, locales } from "@/i18n/config";
import { SITE_URL } from "@/lib/site";

// Built from the CMS, and regenerated with the rest of the site when an
// editor publishes (revalidatePath("/", "layout") in src/cms/hooks.ts).

const STATIC = [
  "/", "/about", "/vision-mission", "/leadership", "/state-associations", "/district-associations",
  "/games", "/championships", "/championships/spl", "/results", "/rankings", "/players",
  "/coaches-officials", "/news", "/gallery", "/videos", "/downloads", "/contact",
  "/privacy", "/terms", "/reviews", "/register", "/verify",
];

type Entry = { path: string; lastModified?: string; priority: number };

function entries({ path, lastModified, priority }: Entry): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(locales.map((l) => [l === "hi" ? "hi-IN" : "en-IN", `${SITE_URL}${href(l, path)}`])),
    "x-default": `${SITE_URL}${href("en", path)}`,
  };
  return locales.map((locale) => ({
    url: `${SITE_URL}${href(locale, path)}`,
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: "weekly" as const,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const find = (collection: "news" | "games" | "championships" | "gallery-albums") =>
    payload.find({
      collection,
      where: collection === "news" ? { _status: { equals: "published" } } : undefined,
      limit: 5000,
      depth: 0,
      pagination: false,
      select: { slug: true, updatedAt: true },
    });
  const [news, games, champs, albums] = await Promise.all([find("news"), find("games"), find("championships"), find("gallery-albums")]);
  const dyn = (base: string, docs: { slug?: string | null; updatedAt: string }[], priority: number, skip: string[] = []) =>
    docs.filter((d) => d.slug && !skip.includes(d.slug)).map((d) => ({ path: `${base}/${d.slug}`, lastModified: d.updatedAt, priority }));

  return [
    ...STATIC.map((path) => ({ path, priority: path === "/" ? 1 : 0.7 })),
    ...dyn("/news", news.docs as never, 0.6),
    ...dyn("/games", games.docs as never, 0.5),
    ...dyn("/championships", champs.docs as never, 0.6, ["spl"]),
    ...dyn("/gallery", albums.docs as never, 0.4),
  ].flatMap(entries);
}
