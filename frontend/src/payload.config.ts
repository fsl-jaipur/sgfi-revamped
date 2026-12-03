import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import sharp from "sharp";
import { AuditLog, Files, Media, Users } from "./cms/collections/system";
import { Downloads, GalleryAlbums, News, Pages, Testimonials, Videos } from "./cms/collections/content";
import {
  Championships,
  CoachesOfficials,
  DistrictAssociations,
  Games,
  Leadership,
  StateAssociations,
} from "./cms/collections/federation";
import { Homepage, SiteSettings } from "./cms/globals";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || "",
  secret: process.env.PAYLOAD_SECRET || "",
  db: mongooseAdapter({ url: process.env.DATABASE_URI || "" }),
  editor: lexicalEditor(),
  sharp,
  // SMTP when configured (staging/production); otherwise emails are printed to the console.
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || "no-reply@studentgames.ind.in",
        defaultFromName: "SGFI website",
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  admin: {
    user: "users",
    importMap: { baseDir: dirname },
    meta: { titleSuffix: " — SGFI CMS" },
  },
  // English and Hindi for every text field marked `localized`. Hindi falls back
  // to English where a translation hasn't been entered yet.
  localization: {
    locales: [
      { label: "English", code: "en" },
      { label: "हिन्दी", code: "hi" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  collections: [
    News,
    Pages,
    GalleryAlbums,
    Videos,
    Downloads,
    Testimonials,
    Championships,
    Games,
    Leadership,
    StateAssociations,
    DistrictAssociations,
    CoachesOfficials,
    Media,
    Files,
    Users,
    AuditLog,
  ],
  globals: [Homepage, SiteSettings],
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  telemetry: false,
});
