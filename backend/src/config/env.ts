// Every environment variable the backend reads, in one place. See .env.example.

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing environment variable ${name} (see backend/.env.example)`);
  return value;
}

const isProd = process.env.NODE_ENV === "production";

export const env = {
  isProd,
  port: Number(process.env.PORT ?? 4000),
  databaseUri: required("DATABASE_URI", isProd ? undefined : "mongodb://127.0.0.1:27017/sgfi_site"),
  jwtSecret: required("JWT_SECRET", isProd ? undefined : "dev-only-secret-change-me"),
  /** Public site; the backend calls its /api/revalidate after every content change. */
  frontendUrl: (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Public address printed in certificate QR codes; defaults to FRONTEND_URL. */
  siteUrl: (process.env.SITE_URL || process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, ""),
  revalidateSecret: process.env.REVALIDATE_SECRET ?? "",
  uploadDir: process.env.UPLOAD_DIR ?? "uploads",
  /** Private files (registration photos) in development. Never served publicly. */
  privateUploadDir: process.env.PRIVATE_UPLOAD_DIR ?? "uploads-private",
  /** Cloudinary account: either CLOUDINARY_URL (cloudinary://<key>:<secret>@<cloud>) or the
   *  three separate variables. When set, uploads go to Cloudinary instead of uploadDir. */
  cloudinaryUrl: process.env.CLOUDINARY_URL ?? "",
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY ?? "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET ?? "",
  /** Top-level Cloudinary folder; use a different one per environment (sgfi-staging, sgfi). */
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER || "sgfi",
  smtp: {
    host: process.env.SMTP_HOST ?? "",
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER ?? "",
    pass: process.env.SMTP_PASS ?? "",
    from: process.env.EMAIL_FROM ?? "no-reply@studentgames.ind.in",
  },
  contactTo: process.env.CONTACT_TO ?? "",
  /** Trust X-Forwarded-For from this many proxies (CDN + frontend). */
  trustProxy: Number(process.env.TRUST_PROXY ?? 1),
};
