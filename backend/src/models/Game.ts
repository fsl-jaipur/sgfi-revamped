import { defineCollection, L, opt } from "./define.js";

export const PILLARS = opt([
  ["athletics", "Athletics & Aquatics"],
  ["team", "Team Sports"],
  ["combat", "Combat Sports"],
  ["mind", "Mind Sports"],
  ["traditional", "Traditional Indian Games"],
]);

export const Game = defineCollection({
  slug: "games",
  label: "Games",
  singular: "Game",
  group: "Federation",
  titleField: "name",
  listColumns: ["name", "pillar", "featured", "order"],
  defaultSort: "order",
  access: "content",
  fields: [
    { name: "name", label: "Name", type: "text", required: true, ...L },
    { name: "pillar", label: "Group", type: "select", required: true, options: PILLARS },
    { name: "icon", label: "Icon", type: "upload", to: "media" },
    { name: "description", label: "Description", type: "textarea", ...L },
    { name: "categories", label: "Categories", type: "array", help: "Age and gender categories, e.g. U-14 Boys", fields: [{ name: "label", label: "Category", type: "text", required: true, ...L }] },
    { name: "rules", label: "Rules file", type: "upload", to: "files" },
    { name: "slug", label: "Web address", type: "slug", from: "name" },
    { name: "featured", label: "Show on the homepage", type: "checkbox" },
    { name: "order", label: "Order", type: "number", default: 0 },
  ],
});
