import fs from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";
import { uploadRoot } from "../middleware/upload.js";

// Where uploaded images and documents live.
//   Cloudinary configured (CLOUDINARY_URL, or CLOUDINARY_CLOUD_NAME +
//   CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET) → Cloudinary (staging/production: survives redeploys,
//                          served from Cloudinary's CDN). The document stores the
//                          full https URL and the Cloudinary id.
//   not configured       → UPLOAD_DIR on local disk (development), served by
//                          this API at /uploads/<kind>/<filename>.

export type Kind = "media" | "files";
export type Stored = { url: string | null; storageId: string | null };

const separateKeys = Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
export const useCloudinary = Boolean(env.cloudinaryUrl) || separateKeys;
if (separateKeys) {
  cloudinary.config({ cloud_name: env.cloudinaryCloudName, api_key: env.cloudinaryApiKey, api_secret: env.cloudinaryApiSecret, secure: true });
} else if (useCloudinary) {
  cloudinary.config({ secure: true }); // reads CLOUDINARY_URL from the environment
}
if (useCloudinary) console.log(`[storage] uploads go to Cloudinary (folder "${env.cloudinaryFolder}")`);

const FOLDER = env.cloudinaryFolder;

/** Saves a file under its (already unique) filename. */
export async function saveUpload(kind: Kind, filename: string, buf: Buffer): Promise<Stored> {
  if (!useCloudinary) {
    await fs.writeFile(path.join(uploadRoot, kind, filename), buf);
    return { url: null, storageId: null };
  }
  // Images are "image" resources (id without extension); documents are "raw"
  // (id keeps the extension so the download has the right name).
  const resourceType = kind === "media" ? "image" : "raw";
  const publicId = kind === "media" ? path.basename(filename, path.extname(filename)) : filename;
  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: `${FOLDER}/${kind}`, public_id: publicId, resource_type: resourceType, overwrite: false }, (err, res) =>
        err || !res ? reject(err ?? new Error("Cloudinary upload failed")) : resolve(res),
      )
      .end(buf);
  });
  return { url: result.secure_url, storageId: `${resourceType}:${result.public_id}` };
}

/** Deletes a stored file. Never throws: a missing file must not block deleting the record. */
export async function removeUpload(kind: Kind, doc: { filename?: string; storageId?: string | null }) {
  try {
    if (doc.storageId) {
      const [resourceType, ...rest] = doc.storageId.split(":");
      if (useCloudinary) await cloudinary.uploader.destroy(rest.join(":"), { resource_type: resourceType, invalidate: true });
    } else if (doc.filename) {
      await fs.rm(path.join(uploadRoot, kind, path.basename(doc.filename)), { force: true });
    }
  } catch (err) {
    console.warn(`[storage] could not delete ${doc.storageId ?? doc.filename}:`, err instanceof Error ? err.message : err);
  }
}

/** Public URL of a stored file: Cloudinary's, or this API's /uploads path. */
export function fileUrl(kind: Kind, doc: { filename: string; url?: string | null }) {
  return doc.url || `/uploads/${kind}/${encodeURIComponent(doc.filename)}`;
}

// ── Private files (registration photos) ────────────────────────────────────
// Never public: on Cloudinary they are "authenticated" assets (no public URL);
// on disk they live in PRIVATE_UPLOAD_DIR, which is not served. Staff read them
// through the admin API (readPrivate), which streams the bytes.
// storageId says where a file is: "local:<folder>/<name>" or "cloudinary:<publicId>:<format>".

const privateRoot = path.resolve(env.privateUploadDir);

export async function savePrivate(folder: "registrations", filename: string, buf: Buffer): Promise<string> {
  if (!useCloudinary) {
    await fs.mkdir(path.join(privateRoot, folder), { recursive: true });
    await fs.writeFile(path.join(privateRoot, folder, filename), buf);
    return `local:${folder}/${filename}`;
  }
  const result = await new Promise<{ public_id: string; format: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: `${FOLDER}/${folder}`, public_id: path.basename(filename, path.extname(filename)), resource_type: "image", type: "authenticated", overwrite: false },
        (err, res) => (err || !res ? reject(err ?? new Error("Cloudinary upload failed")) : resolve(res)),
      )
      .end(buf);
  });
  return `cloudinary:${result.public_id}:${result.format}`;
}

function localPath(storageId: string) {
  const file = path.resolve(privateRoot, storageId.slice("local:".length));
  if (!file.startsWith(privateRoot + path.sep)) throw new Error("Invalid file id.");
  return file;
}

function cloudinaryParts(storageId: string) {
  const rest = storageId.slice("cloudinary:".length);
  const cut = rest.lastIndexOf(":");
  return { publicId: rest.slice(0, cut), format: rest.slice(cut + 1) };
}

/** The file's bytes, or null if it is gone. */
export async function readPrivate(storageId: string): Promise<Buffer | null> {
  try {
    if (storageId.startsWith("local:")) return await fs.readFile(localPath(storageId));
    if (storageId.startsWith("cloudinary:")) {
      const { publicId, format } = cloudinaryParts(storageId);
      // A download link valid for one minute, used only by this server.
      const url = cloudinary.utils.private_download_url(publicId, format, {
        type: "authenticated",
        resource_type: "image",
        expires_at: Math.floor(Date.now() / 1000) + 60,
      });
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
    }
  } catch (err) {
    console.warn(`[storage] could not read ${storageId}:`, err instanceof Error ? err.message : err);
  }
  return null;
}

/** Deletes a private file. Never throws. */
export async function removePrivate(storageId: string) {
  try {
    if (storageId.startsWith("local:")) await fs.rm(localPath(storageId), { force: true });
    else if (storageId.startsWith("cloudinary:")) {
      const { publicId } = cloudinaryParts(storageId);
      await cloudinary.uploader.destroy(publicId, { resource_type: "image", type: "authenticated", invalidate: true });
    }
  } catch (err) {
    console.warn(`[storage] could not delete ${storageId}:`, err instanceof Error ? err.message : err);
  }
}
