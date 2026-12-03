import fs from "node:fs/promises";
import type { Request, Response } from "express";
import { imageSize } from "image-size";
import { Media } from "../models/Media.js";
import { FileDoc } from "../models/FileDoc.js";
import { audit } from "../services/audit.js";
import { revalidateSite } from "../services/revalidate.js";
import { toAdmin, uploadUrl } from "../services/serialize.js";
import { registry } from "../models/define.js";

// Multipart uploads: the file plus its localized text (alt / title) as
// fields "alt.en", "alt.hi" or "title.en", "title.hi".

const text = (req: Request, name: string) => String((req.body as Record<string, string>)?.[name] ?? "").trim();

export async function uploadMedia(req: Request, res: Response) {
  const file = req.file;
  if (!file) return void res.status(400).json({ error: "Choose an image to upload." });
  const alt = { en: text(req, "alt.en"), hi: text(req, "alt.hi") || undefined };
  if (!alt.en) {
    await fs.rm(file.path, { force: true });
    return void res.status(400).json({ error: "Please fix the highlighted fields.", errors: { "alt.en": "Alt text is required." } });
  }
  let width: number | undefined;
  let height: number | undefined;
  try {
    const dim = imageSize(await fs.readFile(file.path));
    width = dim.width;
    height = dim.height;
  } catch {
    await fs.rm(file.path, { force: true });
    return void res.status(400).json({ error: "That file isn't a readable image." });
  }
  const doc = await Media.create({ filename: file.filename, mimeType: file.mimetype, filesize: file.size, width, height, alt, credit: text(req, "credit") || undefined });
  await audit(req.user, "create", "media", String(doc._id), file.filename);
  revalidateSite();
  res.status(201).json({ doc: { ...toAdmin(doc.toObject(), registry.get("media")!.def.fields), url: uploadUrl("media", file.filename) } });
}

export async function uploadFile(req: Request, res: Response) {
  const file = req.file;
  if (!file) return void res.status(400).json({ error: "Choose a file to upload." });
  if (file.mimetype === "application/pdf") {
    const head = Buffer.alloc(5);
    const fh = await fs.open(file.path, "r");
    await fh.read(head, 0, 5, 0);
    await fh.close();
    if (head.toString() !== "%PDF-") {
      await fs.rm(file.path, { force: true });
      return void res.status(400).json({ error: "That file isn't a valid PDF." });
    }
  }
  const title = { en: text(req, "title.en") || file.originalname, hi: text(req, "title.hi") || undefined };
  const doc = await FileDoc.create({ filename: file.filename, mimeType: file.mimetype, filesize: file.size, title });
  await audit(req.user, "create", "files", String(doc._id), title.en);
  revalidateSite();
  res.status(201).json({ doc: { ...toAdmin(doc.toObject(), registry.get("files")!.def.fields), url: uploadUrl("files", file.filename) } });
}
