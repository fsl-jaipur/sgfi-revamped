import type { Request, Response } from "express";
import { imageSize } from "image-size";
import { Media } from "../models/Media.js";
import { FileDoc } from "../models/FileDoc.js";
import { safeName } from "../middleware/upload.js";
import { audit } from "../services/audit.js";
import { revalidateSite } from "../services/revalidate.js";
import { toAdmin } from "../services/serialize.js";
import { fileUrl, saveUpload } from "../services/storage.js";
import { registry } from "../models/define.js";

// Multipart uploads: the file plus its localized text (alt / title) as
// fields "alt.en", "alt.hi" or "title.en", "title.hi". The file is checked in
// memory first and only stored (Cloudinary or local disk) once it is valid.

const text = (req: Request, name: string) => String((req.body as Record<string, string>)?.[name] ?? "").trim();

export async function uploadMedia(req: Request, res: Response) {
  const file = req.file;
  if (!file) return void res.status(400).json({ error: "Choose an image to upload." });
  const alt = { en: text(req, "alt.en"), hi: text(req, "alt.hi") || undefined };
  if (!alt.en) return void res.status(400).json({ error: "Please fix the highlighted fields.", errors: { "alt.en": "Alt text is required." } });
  let width: number | undefined;
  let height: number | undefined;
  try {
    ({ width, height } = imageSize(file.buffer));
  } catch {
    return void res.status(400).json({ error: "That file isn't a readable image." });
  }
  const filename = safeName(file.originalname);
  const stored = await saveUpload("media", filename, file.buffer);
  const doc = await Media.create({
    filename, ...stored, mimeType: file.mimetype, filesize: file.size, width, height, alt,
    credit: text(req, "credit") || undefined, creditUrl: text(req, "creditUrl") || undefined,
  });
  await audit(req.user, "create", "media", String(doc._id), filename);
  revalidateSite();
  res.status(201).json({ doc: { ...toAdmin(doc.toObject(), registry.get("media")!.def.fields), url: fileUrl("media", doc) } });
}

export async function uploadFile(req: Request, res: Response) {
  const file = req.file;
  if (!file) return void res.status(400).json({ error: "Choose a file to upload." });
  if (file.mimetype === "application/pdf" && file.buffer.subarray(0, 5).toString() !== "%PDF-") {
    return void res.status(400).json({ error: "That file isn't a valid PDF." });
  }
  const title = { en: text(req, "title.en") || file.originalname, hi: text(req, "title.hi") || undefined };
  const filename = safeName(file.originalname);
  const stored = await saveUpload("files", filename, file.buffer);
  const doc = await FileDoc.create({ filename, ...stored, mimeType: file.mimetype, filesize: file.size, title });
  await audit(req.user, "create", "files", String(doc._id), title.en);
  revalidateSite();
  res.status(201).json({ doc: { ...toAdmin(doc.toObject(), registry.get("files")!.def.fields), url: fileUrl("files", doc) } });
}
