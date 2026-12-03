import { defineCollection, L } from "./define.js";

/** PDFs and office documents (rules, prospectuses, forms). */
export const FileDoc = defineCollection(
  {
    slug: "files",
    label: "Documents (PDF)",
    singular: "Document",
    group: "Media",
    titleField: "title",
    listColumns: ["title", "filename", "updatedAt"],
    defaultSort: "-createdAt",
    access: "content",
    upload: "document",
    fields: [{ name: "title", label: "Title", type: "text", required: true, ...L }],
  },
  {
    filename: { type: String, required: true, unique: true },
    mimeType: String,
    filesize: Number,
  },
);
