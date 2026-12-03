import { defineCollection, L, opt } from "./define.js";

export const Download = defineCollection({
  slug: "downloads",
  label: "Downloads",
  singular: "Download",
  group: "Content",
  titleField: "title",
  listColumns: ["title", "category", "year"],
  defaultSort: "-year",
  access: "content",
  fields: [
    { name: "title", label: "Title", type: "text", required: true, ...L },
    { name: "file", label: "File", type: "upload", to: "files", required: true },
    { name: "category", label: "Category", type: "select", required: true, options: opt([["rules", "Rules"], ["prospectus", "Prospectus"], ["forms", "Forms"]]) },
    { name: "year", label: "Year", type: "number", required: true, min: 1990, max: 2100 },
  ],
});
