import type { Types } from "mongoose";
import { registry, type Field } from "../models/define.js";

// Turns stored documents into API JSON.
//   toAdmin  — raw values ({ en, hi } kept), relations as ids: for the edit form.
//   toPublic — one language (Hindi falls back to English), relations and uploads
//              replaced by the linked documents, to the requested depth.

export type Locale = "en" | "hi";
type Doc = Record<string, any>;

const idOf = (v: unknown): string | null => (v == null ? null : typeof v === "object" && "_id" in (v as Doc) ? String((v as Doc)._id) : String(v as Types.ObjectId));

/** Public URL of an uploaded file, served by the backend (and proxied by the site). */
export const uploadUrl = (kind: "media" | "files", filename: string) => `/uploads/${kind}/${encodeURIComponent(filename)}`;

function base(doc: Doc): Doc {
  const { _id, __v, _key, passwordHash, loginAttempts, lockUntil, ...rest } = doc;
  void __v; void _key; void passwordHash; void loginAttempts; void lockUntil;
  return { id: String(_id), ...rest };
}

// ── Admin ──────────────────────────────────────────────────────────────────
function adminValue(f: Field, v: unknown): unknown {
  if (v == null) return v;
  switch (f.type) {
    case "relation":
      return f.many ? (v as unknown[]).map(idOf) : idOf(v);
    case "upload":
      return idOf(v);
    case "array":
      return (v as Doc[]).map((row) => ({ id: idOf(row._id), ...adminFields(f.fields, row) }));
    default:
      return v;
  }
}
function adminFields(fields: Field[], doc: Doc): Doc {
  return Object.fromEntries(fields.map((f) => [f.name, adminValue(f, doc[f.name])]));
}
export function toAdmin(doc: Doc, fields: Field[]): Doc {
  const b = base(doc);
  return { ...b, ...adminFields(fields, doc) };
}

// ── Public ─────────────────────────────────────────────────────────────────
function pick(v: unknown, locale: Locale): string | null {
  if (!v || typeof v !== "object") return (v as string) ?? null;
  const o = v as { en?: string; hi?: string };
  return (locale === "hi" ? o.hi || o.en : o.en || o.hi) ?? null;
}

function localize(fields: Field[], doc: Doc, locale: Locale): Doc {
  const out: Doc = {};
  for (const f of fields) {
    const v = doc[f.name];
    if ("localized" in f && f.localized) out[f.name] = pick(v, locale);
    else if (f.type === "array") out[f.name] = ((v as Doc[]) ?? []).map((row) => ({ id: idOf(row._id), ...localize(f.fields, row, locale) }));
    else if (f.type === "relation") out[f.name] = f.many ? ((v as unknown[]) ?? []).map(idOf) : idOf(v);
    else if (f.type === "upload") out[f.name] = idOf(v);
    else out[f.name] = v ?? null;
  }
  return out;
}

/** Visit every relation/upload slot (including inside arrays) of a localized doc. */
function eachRef(fields: Field[], doc: Doc, fn: (to: string, get: () => unknown, set: (v: unknown) => void, many: boolean) => void) {
  for (const f of fields) {
    if (f.type === "relation" || f.type === "upload") {
      fn(f.to, () => doc[f.name], (v) => (doc[f.name] = v), f.type === "relation" && Boolean(f.many));
    } else if (f.type === "array") {
      for (const row of (doc[f.name] as Doc[]) ?? []) eachRef(f.fields, row, fn);
    }
  }
}

function publicUpload(to: "media" | "files", d: Doc, locale: Locale): Doc {
  const common = { id: String(d._id), url: uploadUrl(to, d.filename), filename: d.filename, filesize: d.filesize ?? null, mimeType: d.mimeType ?? null };
  return to === "media"
    ? { ...common, alt: pick(d.alt, locale) ?? "", width: d.width ?? null, height: d.height ?? null, credit: d.credit || null, creditUrl: d.creditUrl || null }
    : { ...common, title: pick(d.title, locale) ?? d.filename };
}

export async function toPublic(docs: Doc[], fields: Field[], locale: Locale, depth = 2): Promise<Doc[]> {
  const out = docs.map((d) => {
    const extra: Doc = { id: String(d._id), createdAt: d.createdAt, updatedAt: d.updatedAt };
    if (d.status && !fields.some((f) => f.name === "status")) extra.status = d.status;
    for (const k of ["filename", "filesize", "mimeType", "width", "height"]) if (d[k] !== undefined) extra[k] = d[k];
    return { ...extra, ...localize(fields, d, locale) };
  });
  if (depth <= 0) return out;

  // Gather ids per target collection, fetch each collection once, resolve recursively.
  const wanted = new Map<string, Set<string>>();
  for (const doc of out)
    eachRef(fields, doc, (to, get, _set, many) => {
      const ids = (many ? (get() as string[]) : [get() as string]).filter(Boolean);
      if (!wanted.has(to)) wanted.set(to, new Set());
      ids.forEach((id) => wanted.get(to)!.add(id));
    });

  const resolved = new Map<string, Map<string, Doc>>();
  for (const [to, ids] of wanted) {
    const entry = registry.get(to);
    if (!entry || !ids.size) continue;
    const filter: Doc = { _id: { $in: [...ids] } };
    if (entry.def.drafts) filter.status = "published";
    const found = (await entry.model.find(filter).lean()) as Doc[];
    const items = entry.def.upload
      ? found.map((d) => publicUpload(to as "media" | "files", d, locale))
      : await toPublic(found, entry.def.fields, locale, depth - 1);
    resolved.set(to, new Map(items.map((i) => [i.id as string, i])));
  }

  for (const doc of out)
    eachRef(fields, doc, (to, get, set, many) => {
      const map = resolved.get(to);
      if (many) set(((get() as string[]) ?? []).map((id) => map?.get(id)).filter(Boolean));
      else set(get() ? (map?.get(get() as string) ?? null) : null);
    });
  return out;
}

export { publicUpload };
