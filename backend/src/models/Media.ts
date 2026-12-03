import { defineCollection, L } from "./define.js";

/** Images. The file itself is stored on disk (UPLOAD_DIR/media) or object storage. */
export const Media = defineCollection(
  {
    slug: "media",
    label: "Media library",
    singular: "Image",
    group: "Media",
    titleField: "filename",
    listColumns: ["filename", "alt", "updatedAt"],
    defaultSort: "-createdAt",
    access: "content",
    upload: "image",
    fields: [
      { name: "alt", label: "Alt text", type: "text", required: true, ...L, help: "Describe the photo for people who can't see it (WCAG). Required." },
      { name: "credit", label: "Credit", type: "text", help: "Who took the photo and its licence, e.g. \"Photo: A. Kumar, CC BY-SA 4.0, via Wikimedia Commons\". Required for photos that are not SGFI's own." },
      { name: "creditUrl", label: "Credit link", type: "url", help: "The photo's source page (needed for Creative Commons photos)" },
    ],
  },
  {
    filename: { type: String, required: true, unique: true },
    /** Full URL when stored on Cloudinary; empty for files on local disk. */
    url: String,
    /** "<resource type>:<Cloudinary public id>", used to delete the file. */
    storageId: String,
    mimeType: String,
    filesize: Number,
    width: Number,
    height: Number,
    /** Set by the seed script so re-runs can find the image again. */
    seedKey: { type: String, index: true, sparse: true },
  },
);
