import { defineCollection, L, opt } from "./define.js";

export const NEWS_CATEGORIES = opt([["announcement", "Announcement"], ["championship", "Championship"], ["achievement", "Achievement"], ["press", "Press"]]);

export const News = defineCollection({
  slug: "news",
  label: "News",
  singular: "News post",
  group: "Content",
  titleField: "title",
  listColumns: ["title", "date", "category", "status"],
  defaultSort: "-date",
  access: "content",
  drafts: true,
  fields: [
    { name: "title", label: "Title", type: "text", required: true, ...L, maxLength: 160 },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "category", label: "Category", type: "select", required: true, default: "announcement", options: NEWS_CATEGORIES },
    { name: "cover", label: "Cover image", type: "upload", to: "media" },
    { name: "excerpt", label: "Summary", type: "textarea", ...L, maxLength: 300, help: "One or two sentences for cards and search results." },
    { name: "body", label: "Article", type: "markdown", required: true, ...L },
    { name: "slug", label: "Web address", type: "slug", from: "title" },
    { name: "featured", label: "Featured", type: "checkbox" },
  ],
});
