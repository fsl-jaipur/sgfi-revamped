import { defineCollection, L, opt } from "./define.js";

export const PILLARS = opt([
  ["athletics", "Athletics & Aquatics"],
  ["team", "Team Sports"],
  ["combat", "Combat Sports"],
  ["mind", "Mind Sports"],
  ["traditional", "Traditional Indian Games"],
]);

// Built-in sport icons; drawn by frontend/src/components/SportIcon.tsx (keep the keys in step).
export const SPORT_SYMBOLS = opt([
  ["pool", "Swimming"],
  ["sports_tennis", "Tennis"],
  ["sports_kabaddi", "Kabaddi"],
  ["sports_martial_arts", "Martial arts (wrestling, judo)"],
  ["chess", "Chess"],
  ["self_improvement", "Yoga"],
  ["sports_basketball", "Basketball"],
  ["sports_cricket", "Cricket"],
  ["sports_handball", "Handball"],
  ["badminton", "Badminton"],
  ["sports_baseball", "Baseball"],
  ["roller_skating", "Skating"],
  ["sprint", "Chase (kho-kho)"],
  ["directions_run", "Running (athletics)"],
  ["sports_gymnastics", "Hop / balance (langdi)"],
  ["carrom", "Carrom"],
  ["gilli_danda", "Gilli-danda"],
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
    { name: "symbol", label: "Icon", type: "select", options: SPORT_SYMBOLS, help: "Built-in sport icon shown on the homepage and games pages" },
    { name: "icon", label: "Custom icon image", type: "upload", to: "media", help: "Optional. Replaces the built-in icon; use a square PNG with a transparent background" },
    { name: "description", label: "Description", type: "textarea", ...L },
    { name: "categories", label: "Categories", type: "array", help: "Age and gender categories, e.g. U-14 Boys", fields: [{ name: "label", label: "Category", type: "text", required: true, ...L }] },
    { name: "rules", label: "Rules file", type: "upload", to: "files" },
    { name: "slug", label: "Web address", type: "slug", from: "name" },
    { name: "featured", label: "Show on the homepage", type: "checkbox" },
    { name: "order", label: "Order", type: "number", default: 0 },
  ],
});
