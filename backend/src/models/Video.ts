import { defineCollection, L } from "./define.js";

export const YOUTUBE_PATTERN = "^(https?://)?(www\\.|m\\.)?(youtube\\.com/(watch\\?v=|embed/|shorts/|live/)|youtu\\.be/)[\\w-]{11}";

export const Video = defineCollection({
  slug: "videos",
  label: "Videos",
  singular: "Video",
  group: "Content",
  titleField: "title",
  listColumns: ["title", "year", "championship"],
  defaultSort: "-year",
  access: "content",
  fields: [
    { name: "title", label: "Title", type: "text", required: true, ...L },
    { name: "youtubeUrl", label: "YouTube URL", type: "url", required: true, pattern: YOUTUBE_PATTERN, help: "Paste a YouTube video link." },
    { name: "year", label: "Year", type: "number", min: 1990, max: 2100 },
    { name: "championship", label: "Championship", type: "relation", to: "championships" },
  ],
});
