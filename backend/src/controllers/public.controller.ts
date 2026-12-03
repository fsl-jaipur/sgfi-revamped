import type { Request, Response } from "express";
import { registry } from "../models/define.js";
import { publicUpload, toPublic, type Locale } from "../services/serialize.js";

// Read-only content API used by the public site. One language per request
// (?locale=hi), drafts and inactive units excluded, linked docs included.

function entryFor(req: Request) {
  const entry = registry.get(String(req.params.collection));
  if (!entry || entry.def.private) throw Object.assign(new Error("Not found."), { status: 404 });
  return entry;
}

function baseFilter(def: import("../models/define.js").CollectionDef): Record<string, unknown> {
  return { ...(def.drafts ? { status: "published" } : {}), ...(def.publicFilter ?? {}) };
}

export async function list(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  const locale: Locale = req.query.locale === "hi" ? "hi" : "en";
  const filter = baseFilter(def);
  if (req.query.featured === "true" && def.fields.some((f) => f.name === "featured")) filter.featured = true;
  const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 1000);
  const sort = def.defaultSort.startsWith("-") ? { [def.defaultSort.slice(1)]: -1 as const } : { [def.defaultSort]: 1 as const };
  const docs = await model.find(filter).sort(sort).limit(limit).lean();
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
  // Uploads come back in the same shape as when they are linked from a document (with url).
  const out = def.upload ? (docs as any[]).map((d) => publicUpload(def.upload === "image" ? "media" : "files", d, locale)) : await toPublic(docs as any[], def.fields, locale);
  res.json({ docs: out });
}

export async function bySlug(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (!def.fields.some((f) => f.type === "slug")) return void res.status(404).json({ error: "Not found." });
  const locale: Locale = req.query.locale === "hi" ? "hi" : "en";
  const doc = await model.findOne({ ...baseFilter(def), slug: String(req.params.slug).toLowerCase() }).lean();
  if (!doc) return void res.status(404).json({ error: "Not found." });
  const [out] = await toPublic([doc as any], def.fields, locale);
  res.json({ doc: out });
}

/** Slugs and last-modified dates, for static generation and the sitemap. */
export async function slugs(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (!def.fields.some((f) => f.type === "slug")) return void res.json({ docs: [] });
  const docs = await model.find(baseFilter(def)).select({ slug: 1, updatedAt: 1 }).lean();
  res.json({ docs: (docs as any[]).map((d) => ({ slug: d.slug, updatedAt: d.updatedAt })) });
}
