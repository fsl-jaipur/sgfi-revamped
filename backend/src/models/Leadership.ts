import { defineCollection, L } from "./define.js";

export const Leadership = defineCollection({
  slug: "leadership",
  label: "Leadership",
  singular: "Leader",
  group: "Federation",
  titleField: "name",
  listColumns: ["name", "role", "committee", "order"],
  defaultSort: "order",
  access: "content",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Role", type: "text", required: true, ...L },
    { name: "photo", label: "Photo", type: "upload", to: "media" },
    { name: "quote", label: "Quote", type: "textarea", ...L },
    { name: "order", label: "Order", type: "number", default: 0, help: "Lower shows first" },
    { name: "committee", label: "Executive Committee member", type: "checkbox", help: "Unticked = founder / office bearer, shown at the top with a photo." },
  ],
});
