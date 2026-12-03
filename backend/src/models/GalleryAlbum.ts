import { defineCollection, L } from "./define.js";

export const GalleryAlbum = defineCollection({
  slug: "gallery-albums",
  label: "Gallery albums",
  singular: "Gallery album",
  group: "Content",
  titleField: "title",
  listColumns: ["title", "year", "championship"],
  defaultSort: "-year",
  access: "content",
  fields: [
    { name: "title", label: "Title", type: "text", required: true, ...L },
    { name: "year", label: "Year", type: "number", min: 1990, max: 2100 },
    { name: "championship", label: "Championship", type: "relation", to: "championships" },
    { name: "event", label: "Event", type: "text", ...L, help: "e.g. Opening ceremony, Final day" },
    {
      name: "images",
      label: "Photos",
      type: "array",
      required: true,
      min: 1,
      fields: [
        { name: "image", label: "Photo", type: "upload", to: "media", required: true },
        { name: "caption", label: "Caption", type: "text", ...L },
      ],
    },
    { name: "slug", label: "Web address", type: "slug", from: "title" },
  ],
});
