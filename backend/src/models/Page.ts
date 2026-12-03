import { defineCollection, L } from "./define.js";

/** About, Vision & Mission, Privacy Policy, Terms of Use. */
export const Page = defineCollection({
  slug: "pages",
  label: "Pages",
  singular: "Page",
  group: "Content",
  titleField: "title",
  listColumns: ["title", "slug", "updatedAt", "status"],
  defaultSort: "title.en",
  access: "content",
  drafts: true,
  fields: [
    { name: "title", label: "Title", type: "text", required: true, ...L },
    { name: "intro", label: "Intro", type: "textarea", ...L },
    { name: "body", label: "Body", type: "markdown", required: true, ...L },
    { name: "metaDescription", label: "Search description", type: "textarea", ...L, maxLength: 200 },
    { name: "slug", label: "Web address", type: "slug", from: "title" },
  ],
});
