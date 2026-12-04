import type { Request, Response } from "express";
import { imageSize } from "image-size";
import { Game } from "../models/Game.js";
import { BOARDS, GENDERS, Registration } from "../models/Registration.js";
import { registry } from "../models/define.js";
import { SiteSettings } from "../models/globals.js";
import { safeName } from "../middleware/upload.js";
import { validateFields } from "../services/validate.js";
import { readPrivate, removePrivate, savePrivate } from "../services/storage.js";
import { sendMail } from "../services/mailer.js";
import { env } from "../config/env.js";

// Athlete registration from the site's Register page (multipart: the fields
// below + an optional "photo"). The site's server action posts here; the
// honeypot, validation and rate limit (routes/registration.routes.ts) run here.
// Errors come back as codes per field, which the site shows in its language.

export type RegistrationError = "required" | "invalid" | "phone" | "email" | "date" | "terms" | "photo";

const TEXT = { fullName: 100, school: 150, state: 60, district: 60, guardianName: 100, email: 120 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Indian mobile: 10 digits starting 6–9, with an optional +91 / 0 prefix. */
export const normalisePhone = (raw: string) => raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

export async function submit(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>;
  // Honeypot: bots fill the hidden "website" field. Pretend it worked.
  if (String(body.website ?? "").trim()) return void res.status(201).json({ ok: true, reference: null });

  const s = (k: string, max = 200) => String(body[k] ?? "").trim().slice(0, max);
  const v = {
    fullName: s("fullName", TEXT.fullName),
    dob: s("dob", 10),
    gender: s("gender", 10),
    school: s("school", TEXT.school),
    board: s("board", 10),
    sport: s("sport", 80),
    state: s("state", TEXT.state),
    district: s("district", TEXT.district),
    guardianName: s("guardianName", TEXT.guardianName),
    guardianPhone: normalisePhone(s("guardianPhone", 20)),
    email: s("email", TEXT.email).toLowerCase(),
  };
  const errors: Partial<Record<keyof typeof v | "terms" | "photo", RegistrationError>> = {};
  for (const k of ["fullName", "dob", "gender", "school", "sport", "state", "district", "guardianName", "guardianPhone"] as const) {
    if (!v[k]) errors[k] = "required";
  }
  if (v.dob && !errors.dob) {
    const d = new Date(`${v.dob}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.dob) || Number.isNaN(d.getTime()) || d > new Date() || d.getUTCFullYear() < 1950) errors.dob = "date";
  }
  if (v.gender && !GENDERS.some((o) => o.value === v.gender)) errors.gender = "invalid";
  if (v.board && !BOARDS.some((o) => o.value === v.board)) errors.board = "invalid";
  if (v.guardianPhone && !/^[6-9]\d{9}$/.test(v.guardianPhone)) errors.guardianPhone = "phone";
  if (v.email && !EMAIL.test(v.email)) errors.email = "email";
  if (!["on", "true", "1"].includes(String(body.terms ?? ""))) errors.terms = "terms";

  // Sport: a game from the CMS, by slug.
  const game = v.sport ? await Game.findOne({ slug: v.sport }).select({ _id: 1, name: 1 }).lean() : null;
  if (v.sport && !game) errors.sport = "invalid";

  // Photo (optional): a real JPG or PNG; the route already limited type and size.
  const file = req.file;
  if (file) {
    try {
      imageSize(file.buffer);
    } catch {
      errors.photo = "photo";
    }
  }
  if (Object.keys(errors).length) return void res.status(400).json({ error: "invalid", errors });

  // Final check against the model, so the stored record always matches its schema.
  const def = registry.get("registrations")!.def;
  const schemaErrors: Record<string, string> = {};
  const data = validateFields(def.fields, { ...v, sport: String(game!._id), status: "new" }, schemaErrors);
  if (Object.keys(schemaErrors).length) {
    const coded = Object.fromEntries(Object.keys(schemaErrors).map((k) => [k, "invalid"]));
    return void res.status(400).json({ error: "invalid", errors: coded });
  }

  const photoId = file ? await savePrivate("registrations", safeName(file.originalname), file.buffer) : null;
  let doc;
  try {
    doc = await Registration.create({ ...data, photoId, photoType: file?.mimetype ?? null });
  } catch (err) {
    if (photoId) await removePrivate(photoId);
    throw err;
  }
  const reference = `REG-${String(doc._id).slice(-6).toUpperCase()}`;
  await Registration.updateOne({ _id: doc._id }, { $set: { reference } });

  // Tell SGFI. The registration is already saved, so a mail problem is only logged.
  notify(reference, v, (game as { name?: { en?: string } }).name?.en ?? v.sport, Boolean(photoId)).catch((err) =>
    console.error("[registration] notification failed", err),
  );
  res.status(201).json({ ok: true, reference });
}

async function notify(reference: string, v: Record<string, string>, sport: string, hasPhoto: boolean) {
  const settings = (await SiteSettings.findOne({ _key: "site-settings" }).lean()) as Record<string, any> | null;
  const to = settings?.contactRecipients || env.contactTo || settings?.email;
  if (!to) return;
  const escape = (x: string) => x.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const rows: [string, string][] = [
    ["Reference", reference],
    ["Athlete", v.fullName],
    ["Date of birth", v.dob],
    ["Sport", sport],
    ["School", v.school],
    ["State / district", `${v.state} / ${v.district}`],
    ["Parent / guardian", `${v.guardianName}, ${v.guardianPhone}`],
    ["Email", v.email || "—"],
    ["Photo", hasPhoto ? "attached in the admin panel" : "none"],
  ];
  const link = `${env.frontendUrl}/admin/registrations/`;
  await sendMail({
    to,
    replyTo: v.email || undefined,
    subject: `[SGFI website] New registration ${reference}: ${v.fullName} (${sport})`,
    text: `${rows.map(([k, x]) => `${k}: ${x}`).join("\n")}\n\nOpen in the admin panel: ${link}`,
    html: `<table>${rows.map(([k, x]) => `<tr><th align="left">${k}</th><td>${escape(x)}</td></tr>`).join("")}</table><p><a href="${link}">Open in the admin panel</a></p>`,
  });
}

/** GET /api/admin/registrations/:id/photo — the private photo, for signed-in admins only. */
export async function photo(req: Request, res: Response) {
  const doc = (await Registration.findById(req.params.id).select({ photoId: 1, photoType: 1 }).lean()) as { photoId?: string; photoType?: string } | null;
  const buf = doc?.photoId ? await readPrivate(doc.photoId) : null;
  if (!buf) return void res.status(404).json({ error: "No photo." });
  res.setHeader("Content-Type", doc!.photoType || "image/jpeg");
  res.setHeader("Cache-Control", "private, no-store");
  res.send(buf);
}
