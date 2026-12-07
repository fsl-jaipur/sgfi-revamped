import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import type { Model } from "mongoose";
import { registry, type CollectionDef, type Field } from "../models/define.js";
import { validateFields } from "../services/validate.js";
import { toAdmin } from "../services/serialize.js";
import { audit, titleOf } from "../services/audit.js";
import { revalidateSite } from "../services/revalidate.js";
import { fileUrl, removePrivate, removeUpload } from "../services/storage.js";
import { hooks, type SaveContext } from "../services/hooks.js";

// Admin CRUD for every collection, driven by the model's field list.

/** Whether a change to this collection must refresh the public site. */
const showsOnSite = (def: CollectionDef) => !def.private || Boolean(def.publicView);

export function entryFor(req: Request) {
  const entry = registry.get(String(req.params.collection));
  if (!entry) throw Object.assign(new Error("Unknown collection."), { status: 404 });
  return entry;
}

function sortOf(def: CollectionDef, raw: unknown) {
  const s = typeof raw === "string" && /^-?[\w.]+$/.test(raw) ? raw : def.defaultSort;
  return s.startsWith("-") ? { [s.slice(1)]: -1 as const } : { [s]: 1 as const };
}

/** Readable cell text for the admin list. */
function cell(f: Field | undefined, v: any): string {
  if (v == null || v === "") return "";
  if (!f) return v instanceof Date ? v.toISOString() : String(v);
  if ("localized" in f && f.localized) return v.en ?? v.hi ?? "";
  if (f.type === "date") return new Date(v).toISOString().slice(0, 10);
  if (f.type === "checkbox") return v ? "Yes" : "No";
  if (f.type === "select") return f.options.find((o) => o.value === v)?.label.split(" — ")[0] ?? v;
  if (f.type === "relation" || f.type === "upload") {
    const one = (x: any) => {
      const target = registry.get(f.to)?.def;
      const t = target ? x?.[target.titleField] : null;
      return t && typeof t === "object" ? (t.en ?? "") : (t ?? "");
    };
    return Array.isArray(v) ? v.map(one).join(", ") : one(v);
  }
  return String(v);
}

export async function list(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 200);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const q = String(req.query.q ?? "").trim();
  const filter: Record<string, unknown> = {};
  if (q) {
    const rx = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    const tf = def.fields.find((f) => f.name === def.titleField);
    const loc = tf && "localized" in tf && tf.localized;
    filter.$or = loc ? [{ [`${def.titleField}.en`]: rx }, { [`${def.titleField}.hi`]: rx }] : [{ [def.titleField]: rx }];
  }
  const populate = def.listColumns.filter((c) => {
    const f = def.fields.find((x) => x.name === c);
    return f && (f.type === "relation" || f.type === "upload");
  });
  const [docs, total] = await Promise.all([
    model.find(filter).sort(sortOf(def, req.query.sort)).skip((page - 1) * limit).limit(limit).populate(populate).lean(),
    model.countDocuments(filter),
  ]);
  res.json({
    docs: (docs as any[]).map((d) => ({
      id: String(d._id),
      title: cell(def.fields.find((f) => f.name === def.titleField), d[def.titleField]) || d.filename || String(d._id),
      status: d.status ?? null,
      thumb: def.upload === "image" ? fileUrl("media", d) : null,
      columns: Object.fromEntries(def.listColumns.map((c) => [c, cell(def.fields.find((f) => f.name === c), d[c] ?? (c === "updatedAt" || c === "createdAt" ? d[c] : undefined))])),
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function getOne(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  const doc = await model.findById(req.params.id).lean();
  if (!doc) return void res.status(404).json({ error: "Not found." });
  const out = toAdmin(doc as any, def.fields);
  if (def.upload) out.url = fileUrl(def.upload === "image" ? "media" : "files", doc as any);
  // Private photo: the admin panel loads it through the API (via /backend), never a public URL.
  if (def.privatePhoto) out.photo = (doc as any).photoId ? `/api/admin/${def.slug}/${String((doc as any)._id)}/photo` : null;
  res.json({ doc: out });
}

/** Runs the collection's `after` hook; when it changed something, returns the document as stored now. */
async function afterSave(def: CollectionDef, model: Model<any>, doc: Record<string, any>, ctx: SaveContext) {
  const note = await hooks[def.slug]?.after?.(doc, ctx);
  return { doc: note ? ((await model.findById(doc._id).lean()) as Record<string, any>) : doc, note };
}

async function prepare(def: CollectionDef, body: Record<string, unknown>, isCreate: boolean) {
  const errors: Record<string, string> = {};
  const data = validateFields(def.fields, body, errors);
  if (def.drafts) data.status = body.status === "published" ? "published" : "draft";
  if (def.slug === "users") {
    const pw = String(body.password ?? "");
    if (isCreate && !pw) errors.password = "Set a password.";
    if (pw && pw.length < 10) errors.password = "Use at least 10 characters.";
    if (pw && !errors.password) data.passwordHash = await bcrypt.hash(pw, 12);
  }
  return { data, errors };
}

export async function create(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (def.readOnly || def.upload || def.noCreate) {
    return void res.status(405).json({ error: def.upload ? "Upload a file instead." : def.noCreate ? "These arrive from the website." : "Read-only." });
  }
  const { data, errors } = await prepare(def, req.body ?? {}, true);
  if (Object.keys(errors).length) return void res.status(400).json({ error: "Please fix the highlighted fields.", errors });
  const ctx: SaveContext = { existing: null, user: req.user };
  await hooks[def.slug]?.before?.(data, ctx);
  const created = await model.create(data);
  await audit(req.user, "create", def.slug, String(created._id), titleOf(created.toObject(), def.titleField));
  const { doc, note } = await afterSave(def, model, created.toObject(), ctx);
  if (showsOnSite(def)) revalidateSite();
  res.status(201).json({ doc: toAdmin(doc, def.fields), note });
}

export async function update(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (def.readOnly) return void res.status(405).json({ error: "Read-only." });
  const existing = await model.findById(req.params.id).lean();
  if (!existing) return void res.status(404).json({ error: "Not found." });
  const { data, errors } = await prepare(def, req.body ?? {}, false);
  if (def.slug === "users" && data.role !== "admin" && (existing as any).role === "admin") {
    const admins = await model.countDocuments({ role: "admin" });
    if (admins <= 1) errors.role = "This is the last admin. Make someone else an admin first.";
  }
  if (Object.keys(errors).length) return void res.status(400).json({ error: "Please fix the highlighted fields.", errors });
  const ctx: SaveContext = { existing: existing as Record<string, any>, user: req.user };
  await hooks[def.slug]?.before?.(data, ctx);
  const updated = await model.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true }).lean();
  await audit(req.user, "update", def.slug, String(req.params.id), titleOf(updated as any, def.titleField));
  const { doc, note } = await afterSave(def, model, updated as any, ctx);
  if (showsOnSite(def)) revalidateSite();
  res.json({ doc: toAdmin(doc, def.fields), note });
}

export async function remove(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (def.readOnly) return void res.status(405).json({ error: "Read-only." });
  if (def.slug === "users") {
    if (req.params.id === req.user!.id) return void res.status(400).json({ error: "You can't delete your own account." });
    const target = await model.findById(req.params.id).lean();
    if ((target as any)?.role === "admin" && (await model.countDocuments({ role: "admin" })) <= 1) {
      return void res.status(400).json({ error: "You can't delete the last admin." });
    }
  }
  const doc = await model.findByIdAndDelete(req.params.id).lean();
  if (!doc) return void res.status(404).json({ error: "Not found." });
  if (def.upload) {
    await removeUpload(def.upload === "image" ? "media" : "files", doc as any);
  }
  if (def.privatePhoto && (doc as any).photoId) await removePrivate((doc as any).photoId);
  await audit(req.user, "delete", def.slug, String(req.params.id), titleOf(doc as any, def.titleField));
  if (showsOnSite(def)) revalidateSite();
  res.json({ ok: true });
}
