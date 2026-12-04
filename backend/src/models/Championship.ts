import { defineCollection, L, opt } from "./define.js";

/** Public championship information. Online entries arrive in Phase 2. */
export const Championship = defineCollection({
  slug: "championships",
  label: "Championships",
  singular: "Championship",
  group: "Federation",
  titleField: "name",
  listColumns: ["name", "level", "startDate", "status"],
  defaultSort: "-startDate",
  access: "content",
  fields: [
    { name: "name", label: "Name", type: "text", required: true, ...L },
    { name: "sport", label: "Sport", type: "relation", to: "games" },
    { name: "level", label: "Level", type: "select", required: true, options: opt([["district", "District"], ["state", "State"], ["zonal", "Zonal"], ["national", "National"]]) },
    { name: "startDate", label: "Start date", type: "date" },
    { name: "endDate", label: "End date", type: "date" },
    { name: "status", label: "Status", type: "select", required: true, default: "upcoming", options: opt([["upcoming", "Upcoming"], ["ongoing", "Ongoing"], ["completed", "Completed"]]) },
    { name: "venue", label: "Venue", type: "text", ...L },
    { name: "summary", label: "Summary", type: "textarea", ...L },
    { name: "body", label: "Details", type: "markdown", ...L },
    {
      name: "stages",
      label: "Format",
      type: "array",
      help: "Optional: the stages of the championship (group stage, playoffs, final…), shown as cards.",
      max: 8,
      fields: [
        { name: "label", label: "Label", type: "text", ...L, maxLength: 40, help: "e.g. Stage 1" },
        { name: "title", label: "Title", type: "text", required: true, ...L, maxLength: 80 },
        { name: "body", label: "Description", type: "textarea", ...L, maxLength: 400 },
      ],
    },
    { name: "cover", label: "Cover image", type: "upload", to: "media" },
    { name: "prospectus", label: "Prospectus", type: "upload", to: "files" },
    { name: "slug", label: "Web address", type: "slug", from: "name" },
  ],
});
