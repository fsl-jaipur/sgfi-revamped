// Read-only access to CMS content for the public pages. Everything runs on the
// server through Payload's local API (no HTTP round trip). Pages are built
// statically and regenerated when an editor publishes (see src/cms/hooks.ts).
import { cache } from "react";
import { getPayload, type Where } from "payload";
import config from "@payload-config";
import type { Locale } from "@/i18n/config";
import type {
  Championship,
  CoachesOfficial,
  DistrictAssociation,
  Download,
  File as CmsFile,
  Game,
  GalleryAlbum,
  Homepage,
  Leadership,
  Media,
  News,
  Page,
  SiteSetting,
  StateAssociation,
  Testimonial,
  Video,
} from "@/payload-types";

export type {
  Championship,
  CoachesOfficial,
  DistrictAssociation,
  Download,
  CmsFile,
  Game,
  GalleryAlbum,
  Homepage,
  Leadership,
  Media,
  News,
  Page,
  SiteSetting,
  StateAssociation,
  Testimonial,
  Video,
};

const payload = cache(() => getPayload({ config }));

const opts = (locale: Locale) => ({ locale, fallbackLocale: "en" as const, overrideAccess: false });
const published: Where = { _status: { equals: "published" } };

async function all<T>(collection: Parameters<Awaited<ReturnType<typeof payload>>["find"]>[0]["collection"], locale: Locale, extra: Record<string, unknown> = {}) {
  const p = await payload();
  const res = await p.find({ collection, limit: 500, depth: 1, pagination: false, ...opts(locale), ...extra });
  return res.docs as T[];
}

async function bySlug<T>(collection: "news" | "pages" | "games" | "championships" | "gallery-albums", slug: string, locale: Locale) {
  const p = await payload();
  const where: Where = collection === "news" || collection === "pages" ? { and: [{ slug: { equals: slug } }, published] } : { slug: { equals: slug } };
  const res = await p.find({ collection, where, limit: 1, depth: 2, ...opts(locale) });
  return (res.docs[0] as T | undefined) ?? null;
}

// ── Globals ────────────────────────────────────────────────────────────────
export const getHomepage = cache(async (locale: Locale) =>
  (await payload()).findGlobal({ slug: "homepage", depth: 1, ...opts(locale) }) as Promise<Homepage>,
);
export const getSettings = cache(async (locale: Locale) =>
  (await payload()).findGlobal({ slug: "site-settings", depth: 0, ...opts(locale) }) as Promise<SiteSetting>,
);

// ── Collections ────────────────────────────────────────────────────────────
export const getPage = cache((slug: string, locale: Locale) => bySlug<Page>("pages", slug, locale));

export const getNews = cache((locale: Locale) => all<News>("news", locale, { where: published, sort: "-date" }));
export const getNewsPost = cache((slug: string, locale: Locale) => bySlug<News>("news", slug, locale));

export const getAlbums = cache((locale: Locale) => all<GalleryAlbum>("gallery-albums", locale, { sort: "-year", depth: 2 }));
export const getAlbum = cache((slug: string, locale: Locale) => bySlug<GalleryAlbum>("gallery-albums", slug, locale));

export const getVideos = cache((locale: Locale) => all<Video>("videos", locale, { sort: "-year" }));
export const getDownloads = cache((locale: Locale) => all<Download>("downloads", locale, { sort: "-year" }));
export const getTestimonials = cache((locale: Locale) => all<Testimonial>("testimonials", locale, { sort: "order" }));
export const getLeaders = cache((locale: Locale) => all<Leadership>("leadership", locale, { sort: "order" }));

export const getStateAssociations = cache((locale: Locale) =>
  all<StateAssociation>("state-associations", locale, { where: { active: { equals: true } }, sort: "state" }),
);
export const getDistrictAssociations = cache((locale: Locale) =>
  all<DistrictAssociation>("district-associations", locale, { sort: "district" }),
);

export const getGames = cache((locale: Locale) => all<Game>("games", locale, { sort: "order" }));
export const getGame = cache((slug: string, locale: Locale) => bySlug<Game>("games", slug, locale));

export const getChampionships = cache((locale: Locale) => all<Championship>("championships", locale, { sort: "-startDate" }));
export const getChampionship = cache((slug: string, locale: Locale) => bySlug<Championship>("championships", slug, locale));

export const getCoaches = cache((locale: Locale) => all<CoachesOfficial>("coaches-officials", locale, { sort: "name" }));

/** Slugs for generateStaticParams. */
export async function slugsOf(collection: "news" | "games" | "championships" | "gallery-albums"): Promise<string[]> {
  const p = await payload();
  const res = await p.find({
    collection,
    where: collection === "news" ? published : undefined,
    limit: 1000,
    depth: 0,
    pagination: false,
    select: { slug: true },
  });
  return res.docs.map((d) => (d as { slug: string }).slug);
}

// ── Helpers ────────────────────────────────────────────────────────────────
/** A populated upload, or null when it is only an id or missing. */
export function asMedia(value: unknown): Media | null {
  return value && typeof value === "object" && "url" in value ? (value as Media) : null;
}
export function asFile(value: unknown): CmsFile | null {
  return value && typeof value === "object" && "url" in value ? (value as CmsFile) : null;
}
export function asDoc<T extends { id: string }>(value: unknown): T | null {
  return value && typeof value === "object" && "id" in value ? (value as T) : null;
}

/** Same-origin path for an upload, so next/image can optimise it. */
export function mediaSrc(m: { url?: string | null } | null | undefined): string | null {
  if (!m?.url) return null;
  try {
    return new URL(m.url, "http://local").pathname;
  } catch {
    return m.url;
  }
}

/** True when a value is still an "[SGFI to provide: …]" placeholder. */
export const isPlaceholder = (value: string | null | undefined) => Boolean(value?.startsWith("[SGFI to provide"));
