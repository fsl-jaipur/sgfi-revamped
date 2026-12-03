import { defineCollection, L } from "./define.js";

export const DistrictAssociation = defineCollection({
  slug: "district-associations",
  label: "District associations",
  singular: "District association",
  group: "Federation",
  titleField: "district",
  listColumns: ["district", "state", "head"],
  defaultSort: "district.en",
  access: "content",
  fields: [
    { name: "district", label: "District", type: "text", required: true, ...L },
    { name: "state", label: "State", type: "relation", to: "state-associations", required: true },
    { name: "head", label: "District head", type: "text" },
    { name: "phone", label: "Phone", type: "text" },
    { name: "email", label: "Email", type: "email" },
  ],
});
