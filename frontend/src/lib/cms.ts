// Read-only content for the public pages, fetched from the backend API
// (BACKEND_URL, server-side only). Responses are cached under the "cms" tag;
// the backend calls /api/revalidate after every change, which clears the tag
// and regenerates the static pages.
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import type {
  Championship,
  CmsFile,
  CoachesOfficial,
  DistrictAssociation,
  Download,
  Game,
  GalleryAlbum,
  Homepage,
  Leadership,
  Media,
  News,
  Page,
  PublicPlayer,
  Participants,
  Rankings,
  Result,
  SiteSetting,
  StateAssociation,
  Testimonial,
  Video,
} from "./types";

export type {
  Championship,
  CmsFile,
  CoachesOfficial,
  DistrictAssociation,
  Download,
  Game,
  GalleryAlbum,
  Homepage,
  Leadership,
  Media,
  News,
  Page,
  PublicPlayer,
  Participants,
  Rankings,
  Result,
  SiteSetting,
  StateAssociation,
  Testimonial,
  Video,
};

export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "");
export const CMS_TAG = "cms";

// A sleeping backend (e.g. a free hosting plan) can take ~1 minute to wake, so
// each request waits up to 30 s and is tried twice, then fails with a message
// that names the backend instead of a bare "fetch failed".
const TIMEOUT_MS = 30_000;
const ATTEMPTS = 2;

async function get(url: string): Promise<Response> {
  let last: unknown;
  for (let i = 0; i < ATTEMPTS; i++) {
    try {
      return await fetch(url, { next: { tags: [CMS_TAG] }, cache: "force-cache", signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (err) {
      last = err;
    }
  }
  throw new Error(
    `Backend did not answer: ${url}. Is the API running and reachable at BACKEND_URL=${BACKEND_URL}? ` +
      `Check ${BACKEND_URL}/api/health. (${last instanceof Error ? last.message : String(last)})`,
  );
}

async function api<T>(path: string, { allow404 = false } = {}): Promise<T | null> {
  const res = await get(`${BACKEND_URL}/api/public${path}`);
  if (allow404 && res.status === 404) return null;
  if (!res.ok) throw new Error(`Backend ${res.status} for ${path}`);
  return (await res.json()) as T;
}

const list = async <T>(collection: string, locale: Locale, query = "") =>
  ((await api<{ docs: T[] }>(`/${collection}?locale=${locale}${query}`))?.docs ?? []) as T[];
const one = async <T>(collection: string, slug: string, locale: Locale) =>
  (await api<{ doc: T }>(`/${collection}/${encodeURIComponent(slug)}?locale=${locale}`, { allow404: true }))?.doc ?? null;

// ── Globals ────────────────────────────────────────────────────────────────
// The homepage and site settings are created by the backend seed (npm run seed);
// every page needs them, so a missing one is a setup error, reported as such.
async function global<T>(slug: string, locale: Locale): Promise<T> {
  const doc = (await api<{ doc: T | null }>(`/globals/${slug}?locale=${locale}`))?.doc;
  if (!doc) throw new Error(`"${slug}" is missing in the database behind ${BACKEND_URL}. Run "npm run seed" in backend/ against that database.`);
  return doc;
}
export const getHomepage = cache((locale: Locale) => global<Homepage>("homepage", locale));
export const getSettings = cache((locale: Locale) => global<SiteSetting>("site-settings", locale));

// ── Collections ────────────────────────────────────────────────────────────
export const getPage = cache((slug: string, locale: Locale) => one<Page>("pages", slug, locale));
export const getNews = cache((locale: Locale) => list<News>("news", locale));
export const getNewsPost = cache((slug: string, locale: Locale) => one<News>("news", slug, locale));
export const getAlbums = cache((locale: Locale) => list<GalleryAlbum>("gallery-albums", locale));
export const getAlbum = cache((slug: string, locale: Locale) => one<GalleryAlbum>("gallery-albums", slug, locale));
export const getVideos = cache((locale: Locale) => list<Video>("videos", locale));
export const getDownloads = cache((locale: Locale) => list<Download>("downloads", locale));
export const getTestimonials = cache((locale: Locale) => list<Testimonial>("testimonials", locale));
export const getLeaders = cache((locale: Locale) => list<Leadership>("leadership", locale));
export const getStateAssociations = cache((locale: Locale) => list<StateAssociation>("state-associations", locale));
export const getDistrictAssociations = cache((locale: Locale) => list<DistrictAssociation>("district-associations", locale));
export const getGames = cache((locale: Locale) => list<Game>("games", locale));
export const getGame = cache((slug: string, locale: Locale) => one<Game>("games", slug, locale));
export const getChampionships = cache((locale: Locale) => list<Championship>("championships", locale));
export const getChampionship = cache((slug: string, locale: Locale) => one<Championship>("championships", slug, locale));
export const getCoaches = cache((locale: Locale) => list<CoachesOfficial>("coaches-officials", locale));
export const getResults = cache((locale: Locale) => list<Result>("results", locale));
/** Medal tables by state, school and athlete (all results), counted by the backend from published results. */
export const getRankings = cache(
  async (locale: Locale) =>
    (await api<Rankings>(`/rankings?locale=${locale}`)) ?? { states: [], schools: [], athletes: [], filters: { games: [], ageGroups: [], genders: [], levels: [] } },
);
/** Confirmed entries of a championship, by category. */
export const getParticipants = cache(
  async (slug: string, locale: Locale) =>
    (await api<Participants>(`/championships/${encodeURIComponent(slug)}/participants?locale=${locale}`, { allow404: true })) ?? { categories: [] },
);
/** Players whose families agreed to be listed (public fields only). */
export const getPlayers = cache((locale: Locale) => list<PublicPlayer>("players", locale));
/** Images that carry a photographer/licence credit, for the photo-credits page. */
export const getCreditedMedia = cache(async (locale: Locale) => (await list<Media>("media", locale)).filter((m) => m.credit));

/** Slugs (and last-modified dates) for generateStaticParams and the sitemap. */
export async function slugsWithDates(collection: "news" | "games" | "championships" | "gallery-albums") {
  return (await api<{ docs: { slug: string; updatedAt: string }[] }>(`/${collection}/slugs`))?.docs ?? [];
}
export async function slugsOf(collection: "news" | "games" | "championships" | "gallery-albums") {
  return (await slugsWithDates(collection)).map((d) => d.slug);
}

// ── Helpers ────────────────────────────────────────────────────────────────
export function asMedia(value: unknown): Media | null {
  return value && typeof value === "object" && "url" in value && "alt" in value ? (value as Media) : null;
}
export function asFile(value: unknown): CmsFile | null {
  return value && typeof value === "object" && "url" in value ? (value as CmsFile) : null;
}
export function asDoc<T extends { id: string }>(value: unknown): T | null {
  return value && typeof value === "object" && "id" in value ? (value as T) : null;
}

/** Same-origin path of an upload (/uploads/…, proxied to the backend), for next/image. */
export function mediaSrc(m: { url?: string | null } | null | undefined): string | null {
  return m?.url ?? null;
}

/** Absolute URL for structured data and sharing: uploads on Cloudinary already are. */
export function absoluteUrl(url: string, siteUrl: string): string {
  return /^https?:\/\//.test(url) ? url : `${siteUrl}${url}`;
}

/** True when a value is still an "[SGFI to provide: …]" placeholder. */
export const isPlaceholder = (value: string | null | undefined) => Boolean(value?.startsWith("[SGFI to provide"));
