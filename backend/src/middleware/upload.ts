import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { env } from "../config/env.js";

// Uploaded files go to UPLOAD_DIR/media (images) and UPLOAD_DIR/files (documents)
// with a random suffix so names never collide. Types and sizes are checked here.

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const DOC_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export const uploadRoot = path.resolve(env.uploadDir);
for (const sub of ["media", "files"]) fs.mkdirSync(path.join(uploadRoot, sub), { recursive: true });

function safeName(original: string) {
  const ext = path.extname(original).toLowerCase().replace(/[^.a-z0-9]/g, "");
  const stem = path
    .basename(original, path.extname(original))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "file";
  return `${stem}-${crypto.randomBytes(3).toString("hex")}${ext}`;
}

function uploader(kind: "media" | "files", types: string[], maxMb: number) {
  return multer({
    storage: multer.diskStorage({
      destination: path.join(uploadRoot, kind),
      filename: (_req, file, cb) => cb(null, safeName(file.originalname)),
    }),
    limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (types.includes(file.mimetype)) cb(null, true);
      else cb(Object.assign(new Error(`This file type isn't allowed (${file.mimetype}).`), { status: 400 }));
    },
  }).single("file");
}

export const uploadImage = uploader("media", IMAGE_TYPES, 15);
export const uploadDocument = uploader("files", DOC_TYPES, 25);
