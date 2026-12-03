import type { CollectionConfig } from "payload";
import { contentAccess, isStaff, publishedOrStaff } from "../access";
import { contentHooks } from "../hooks";
import { slugField, yearField } from "../fields";

// Editorial content: news, pages, media albums, videos, downloads, testimonials.

const L = { localized: true } as const;

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "News post", plural: "News" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "date", "category", "featured", "_status"], group: "Content" },
  defaultSort: "-date",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { ...contentAccess, read: publishedOrStaff },
  hooks: contentHooks,
  fields: [
    { name: "title", type: "text", required: true, ...L },
    {
      type: "row",
      fields: [
        { name: "date", type: "date", required: true, defaultValue: () => new Date().toISOString(), admin: { width: "50%", date: { pickerAppearance: "dayOnly" } } },
        {
          name: "category",
          type: "select",
          required: true,
          defaultValue: "announcement",
          admin: { width: "50%" },
          options: [
            { label: "Announcement", value: "announcement" },
            { label: "Championship", value: "championship" },
            { label: "Achievement", value: "achievement" },
            { label: "Press", value: "press" },
          ],
        },
      ],
    },
    { name: "cover", type: "upload", relationTo: "media" },
    { name: "excerpt", type: "textarea", ...L, maxLength: 300, admin: { description: "One or two sentences for cards and search results." } },
    { name: "body", type: "richText", required: true, ...L },
    slugField(),
    { name: "featured", type: "checkbox", defaultValue: false, admin: { position: "sidebar" } },
  ],
};

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Page", plural: "Pages" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "updatedAt", "_status"],
    group: "Content",
    description: "About, Vision & Mission, Privacy Policy and Terms.",
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { ...contentAccess, read: publishedOrStaff },
  hooks: contentHooks,
  fields: [
    { name: "title", type: "text", required: true, ...L },
    { name: "intro", type: "textarea", ...L },
    { name: "body", type: "richText", required: true, ...L },
    { name: "metaDescription", type: "textarea", ...L, maxLength: 200 },
    slugField(),
  ],
};

export const GalleryAlbums: CollectionConfig = {
  slug: "gallery-albums",
  labels: { singular: "Gallery album", plural: "Gallery albums" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "year", "championship"], group: "Content" },
  defaultSort: "-year",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "title", type: "text", required: true, ...L },
    {
      type: "row",
      fields: [
        yearField(false),
        { name: "championship", type: "relationship", relationTo: "championships", admin: { width: "75%" } },
      ],
    },
    { name: "event", type: "text", ...L, admin: { description: "e.g. Opening ceremony, Final day" } },
    {
      name: "images",
      type: "array",
      required: true,
      minRows: 1,
      labels: { singular: "Photo", plural: "Photos" },
      fields: [
        { name: "image", type: "upload", relationTo: "media", required: true },
        { name: "caption", type: "text", ...L },
      ],
    },
    slugField(),
  ],
};

const YOUTUBE = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)[\w-]{11}/;

export const Videos: CollectionConfig = {
  slug: "videos",
  admin: { useAsTitle: "title", defaultColumns: ["title", "year", "championship"], group: "Content" },
  defaultSort: "-year",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "title", type: "text", required: true, ...L },
    {
      name: "youtubeUrl",
      label: "YouTube URL",
      type: "text",
      required: true,
      validate: (v: string | null | undefined) => (v && YOUTUBE.test(v)) || "Paste a YouTube video link.",
    },
    {
      type: "row",
      fields: [yearField(false), { name: "championship", type: "relationship", relationTo: "championships", admin: { width: "75%" } }],
    },
  ],
};

export const Downloads: CollectionConfig = {
  slug: "downloads",
  admin: { useAsTitle: "title", defaultColumns: ["title", "category", "year"], group: "Content" },
  defaultSort: "-year",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "title", type: "text", required: true, ...L },
    { name: "file", type: "upload", relationTo: "files", required: true },
    {
      type: "row",
      fields: [
        {
          name: "category",
          type: "select",
          required: true,
          admin: { width: "50%" },
          options: [
            { label: "Rules", value: "rules" },
            { label: "Prospectus", value: "prospectus" },
            { label: "Forms", value: "forms" },
          ],
        },
        yearField(),
      ],
    },
  ],
};

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  admin: { useAsTitle: "name", defaultColumns: ["name", "place", "sport", "stars"], group: "Content" },
  access: { ...contentAccess, create: isStaff },
  hooks: contentHooks,
  fields: [
    { name: "name", type: "text", required: true },
    { name: "place", type: "text", ...L },
    { name: "sport", type: "relationship", relationTo: "games" },
    { name: "stars", type: "number", min: 1, max: 5, defaultValue: 5, required: true },
    { name: "text", type: "textarea", required: true, ...L },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
