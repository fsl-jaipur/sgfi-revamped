import { defineCollection, L } from "./define.js";

export const Testimonial = defineCollection({
  slug: "testimonials",
  label: "Testimonials",
  singular: "Testimonial",
  group: "Content",
  titleField: "name",
  listColumns: ["name", "place", "stars"],
  defaultSort: "order",
  access: "content",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "place", label: "Place", type: "text", ...L },
    { name: "sport", label: "Sport", type: "relation", to: "games" },
    { name: "stars", label: "Stars (1–5)", type: "number", required: true, min: 1, max: 5, default: 5 },
    { name: "text", label: "Testimonial", type: "textarea", required: true, ...L },
    { name: "order", label: "Order", type: "number", default: 0, help: "Lower shows first" },
  ],
});
