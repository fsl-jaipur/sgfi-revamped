// Mirrors backend/src/models/define.ts (sent by GET /api/admin/meta).

type Base = { name: string; label: string; help?: string; required?: boolean; readOnly?: boolean };

export type Field =
  | (Base & { type: "text" | "textarea" | "markdown" | "email" | "url"; localized?: boolean; maxLength?: number; pattern?: string })
  | (Base & { type: "slug"; from: string })
  | (Base & { type: "number"; min?: number; max?: number; default?: number })
  | (Base & { type: "date" })
  | (Base & { type: "checkbox"; default?: boolean })
  | (Base & { type: "select"; options: { value: string; label: string }[]; default?: string })
  | (Base & { type: "relation"; to: string; many?: boolean })
  | (Base & { type: "upload"; to: "media" | "files" })
  | (Base & { type: "array"; fields: Field[]; min?: number; max?: number });

export type CollectionDef = {
  slug: string;
  label: string;
  singular: string;
  group: string;
  titleField: string;
  listColumns: string[];
  fields: Field[];
  access: "content" | "admin";
  drafts?: boolean;
  upload?: "image" | "document";
  readOnly?: boolean;
  private?: boolean;
  /** Records arrive from the website (registrations): edit and delete only. */
  noCreate?: boolean;
  /** Records may carry a private photo, returned by GET as `photo` (an API path). */
  privatePhoto?: boolean;
};

export type GlobalDef = { slug: string; label: string; group: string; access: "content" | "admin"; fields: Field[] };

export type SessionUser = { id: string; email: string; name: string; role: "admin" | "editor" };

export type Meta = { user: SessionUser; collections: CollectionDef[]; globals: GlobalDef[] };

// Shape comes from the model definitions at runtime.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Values = Record<string, any>;

/** Public page of a document, for the "View on site" link. */
export const SITE_PATHS: Record<string, (doc: Values) => string | null> = {
  news: (d) => `/en/news/${d.slug}/`,
  games: (d) => `/en/games/${d.slug}/`,
  championships: (d) => `/en/championships/${d.slug}/`,
  "gallery-albums": (d) => `/en/gallery/${d.slug}/`,
  pages: (d) => (d.slug === "about" || d.slug === "vision-mission" || d.slug === "privacy" || d.slug === "terms" ? `/en/${d.slug}/` : null),
};
