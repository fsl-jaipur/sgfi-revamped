import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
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
