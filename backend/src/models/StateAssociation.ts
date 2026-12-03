import { defineCollection, L, opt } from "./define.js";

export const REGIONS = ["North", "South", "East", "West", "Central", "North-East"] as const;

export const StateAssociation = defineCollection({
  slug: "state-associations",
  label: "State associations",
  singular: "State association",
  group: "Federation",
  titleField: "unitName",
  listColumns: ["state", "unitName", "affiliationNumber", "region", "active"],
  defaultSort: "state.en",
  access: "content",
  publicFilter: { active: true },
  fields: [
    { name: "state", label: "State", type: "text", required: true, ...L },
    { name: "region", label: "Region", type: "select", required: true, options: opt(REGIONS.map((r) => [r, r])) },
    { name: "unitName", label: "Unit name", type: "text", required: true, ...L },
    { name: "affiliationNumber", label: "Affiliation number", type: "text", help: "As issued by SGFI, e.g. SGFI/RJ/014" },
    { name: "head", label: "Unit head", type: "text" },
    { name: "phone", label: "Phone", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "active", label: "Active", type: "checkbox", default: true, help: "Inactive units are hidden from the site." },
  ],
});
