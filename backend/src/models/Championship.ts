import { defineCollection, L, opt } from "./define.js";

/**
 * Public championship information, with its categories, entry window and
 * schedule. With "Accept online entries" on and the deadline not passed, the
 * site shows an entry form (POST /api/entries); staff confirm entries in
 * Athletes → Entries, and confirmed entries make the participant list.
 */
export const CATEGORY_GENDERS = opt([["boys", "Boys"], ["girls", "Girls"], ["open", "Open (anyone)"]]);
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
    {
      name: "categories",
      label: "Categories",
      type: "array",
      max: 40,
      help: "The groups athletes enter, e.g. Under-14 Boys. Needed for online entries.",
      fields: [
        { name: "name", label: "Name", type: "text", required: true, ...L, maxLength: 60, help: "e.g. Under-14 Boys" },
        { name: "gender", label: "Who can enter", type: "select", required: true, default: "open", options: CATEGORY_GENDERS },
        { name: "bornOnOrAfter", label: "Born on or after", type: "date", help: "Age limit, e.g. 1 Jan 2012 for Under-14 in 2026. Leave empty for no limit." },
      ],
    },
    { name: "entriesOpen", label: "Accept online entries", type: "checkbox", default: false, help: "Shows the entry form on the championship page until the deadline." },
    { name: "entryDeadline", label: "Last day for entries", type: "date", help: "Entries close at the end of this day (India time)." },
    {
      name: "schedule",
      label: "Schedule",
      type: "array",
      max: 120,
      help: "Optional: what happens when. Shown as a timetable on the championship page.",
      fields: [
        { name: "date", label: "Date", type: "date", required: true },
        { name: "time", label: "Time", type: "text", maxLength: 20, help: "e.g. 09:30" },
        { name: "title", label: "What", type: "text", required: true, ...L, maxLength: 120, help: "e.g. Under-14 Boys — league matches" },
        { name: "venue", label: "Where", type: "text", ...L, maxLength: 120 },
      ],
    },
    { name: "cover", label: "Cover image", type: "upload", to: "media" },
    { name: "prospectus", label: "Prospectus", type: "upload", to: "files" },
    { name: "slug", label: "Web address", type: "slug", from: "name" },
  ],
});
