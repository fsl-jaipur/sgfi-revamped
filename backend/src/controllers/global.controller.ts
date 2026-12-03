import type { Request, Response } from "express";
import { globalRegistry } from "../models/define.js";
import { validateFields } from "../services/validate.js";
import { toAdmin, toPublic, type Locale } from "../services/serialize.js";
import { audit } from "../services/audit.js";
import { revalidateSite } from "../services/revalidate.js";

function entryFor(req: Request) {
  const entry = globalRegistry.get(String(req.params.slug));
  if (!entry) throw Object.assign(new Error("Unknown global."), { status: 404 });
  return entry;
}

export async function adminGet(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (def.access === "admin" && req.user!.role !== "admin") return void res.status(403).json({ error: "Only admins can do this." });
  const doc = (await model.findOne({ _key: def.slug }).lean()) ?? { _id: def.slug };
  res.json({ doc: toAdmin(doc as any, def.fields) });
}

export async function adminPut(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  if (def.access === "admin" && req.user!.role !== "admin") return void res.status(403).json({ error: "Only admins can do this." });
  const errors: Record<string, string> = {};
  const data = validateFields(def.fields, req.body ?? {}, errors);
  if (Object.keys(errors).length) return void res.status(400).json({ error: "Please fix the highlighted fields.", errors });
  const doc = await model.findOneAndUpdate({ _key: def.slug }, { $set: data, $setOnInsert: { _key: def.slug } }, { upsert: true, new: true, runValidators: true }).lean();
  await audit(req.user, "update", `global:${def.slug}`, def.slug, def.label);
  revalidateSite();
  res.json({ doc: toAdmin(doc as any, def.fields) });
}

export async function publicGet(req: Request, res: Response) {
  const { def, model } = entryFor(req);
  const locale: Locale = req.query.locale === "hi" ? "hi" : "en";
  const doc = await model.findOne({ _key: def.slug }).lean();
  if (!doc) return void res.json({ doc: null });
  const [out] = await toPublic([doc as any], def.fields, locale, 2);
  res.json({ doc: out });
}
