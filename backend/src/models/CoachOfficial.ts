import { defineCollection, L, opt } from "./define.js";

export const CoachOfficial = defineCollection({
  slug: "coaches-officials",
  label: "Coaches & officials",
  singular: "Coach / official",
  group: "Federation",
  titleField: "name",
  listColumns: ["name", "role", "sport", "state"],
  defaultSort: "name",
  access: "content",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Role", type: "select", required: true, options: opt([["coach", "Coach"], ["referee", "Referee / umpire"], ["judge", "Judge"], ["technical", "Technical official"]]) },
    { name: "sport", label: "Sport", type: "relation", to: "games" },
    { name: "state", label: "State", type: "text", ...L },
    { name: "photo", label: "Photo", type: "upload", to: "media" },
  ],
});
