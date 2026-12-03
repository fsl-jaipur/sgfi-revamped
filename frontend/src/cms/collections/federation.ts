import type { CollectionConfig } from "payload";
import { contentAccess } from "../access";
import { contentHooks } from "../hooks";
import { slugField } from "../fields";

// The federation itself: people, units, sports and championships.

const L = { localized: true } as const;

const contactFields = [
  {
    type: "row" as const,
    fields: [
      { name: "phone", type: "text" as const, admin: { width: "50%" } },
      { name: "email", type: "email" as const, admin: { width: "50%" } },
    ],
  },
];

export const Leadership: CollectionConfig = {
  slug: "leadership",
  labels: { singular: "Leader", plural: "Leadership" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "role", "committee", "order"], group: "Federation" },
  defaultSort: "order",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "name", type: "text", required: true },
    { name: "role", type: "text", required: true, ...L },
    { name: "photo", type: "upload", relationTo: "media" },
    { name: "quote", type: "textarea", ...L },
    {
      type: "row",
      fields: [
        { name: "order", type: "number", defaultValue: 0, admin: { width: "50%", description: "Lower shows first" } },
        {
          name: "committee",
          label: "Executive Committee member",
          type: "checkbox",
          defaultValue: false,
          admin: { width: "50%", description: "Unticked = founder / office bearer, shown at the top with a photo." },
        },
      ],
    },
  ],
};

export const REGIONS = ["North", "South", "East", "West", "Central", "North-East"] as const;

export const StateAssociations: CollectionConfig = {
  slug: "state-associations",
  labels: { singular: "State association", plural: "State associations" },
  admin: { useAsTitle: "unitName", defaultColumns: ["state", "unitName", "affiliationNumber", "region", "active"], group: "Federation" },
  defaultSort: "state",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    {
      type: "row",
      fields: [
        { name: "state", type: "text", required: true, ...L, admin: { width: "50%" } },
        { name: "region", type: "select", required: true, options: [...REGIONS], admin: { width: "50%" } },
      ],
    },
    { name: "unitName", type: "text", required: true, ...L },
    { name: "affiliationNumber", type: "text", admin: { description: "As issued by SGFI, e.g. SGFI/RJ/014" } },
    { name: "head", label: "Unit head", type: "text" },
    ...contactFields,
    { name: "active", type: "checkbox", defaultValue: true, admin: { position: "sidebar", description: "Inactive units are hidden from the site." } },
  ],
};

export const DistrictAssociations: CollectionConfig = {
  slug: "district-associations",
  labels: { singular: "District association", plural: "District associations" },
  admin: { useAsTitle: "district", defaultColumns: ["district", "state", "head"], group: "Federation" },
  defaultSort: "district",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "district", type: "text", required: true, ...L },
    { name: "state", type: "relationship", relationTo: "state-associations", required: true },
    { name: "head", label: "District head", type: "text" },
    ...contactFields,
  ],
};

export const PILLARS = [
  { label: "Athletics & Aquatics", value: "athletics" },
  { label: "Team Sports", value: "team" },
  { label: "Combat Sports", value: "combat" },
  { label: "Mind Sports", value: "mind" },
  { label: "Traditional Indian Games", value: "traditional" },
];

export const Games: CollectionConfig = {
  slug: "games",
  labels: { singular: "Game", plural: "Games" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "pillar", "featured", "order"], group: "Federation" },
  defaultSort: "order",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "name", type: "text", required: true, ...L },
    { name: "pillar", label: "Group", type: "select", required: true, options: PILLARS },
    { name: "icon", type: "upload", relationTo: "media" },
    { name: "description", type: "textarea", ...L },
    {
      name: "categories",
      type: "array",
      labels: { singular: "Category", plural: "Categories" },
      admin: { description: "Age and gender categories, e.g. U-14 Boys" },
      fields: [{ name: "label", type: "text", required: true, ...L }],
    },
    { name: "rules", label: "Rules file", type: "upload", relationTo: "files" },
    slugField("name"),
    { name: "featured", type: "checkbox", defaultValue: false, admin: { position: "sidebar", description: "Show on the homepage" } },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};

export const Championships: CollectionConfig = {
  slug: "championships",
  labels: { singular: "Championship", plural: "Championships" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "level", "startDate", "status"],
    group: "Federation",
    description: "Public information only. Online entries open in Phase 2.",
  },
  defaultSort: "-startDate",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "name", type: "text", required: true, ...L },
    {
      type: "row",
      fields: [
        { name: "sport", type: "relationship", relationTo: "games", admin: { width: "50%" } },
        {
          name: "level",
          type: "select",
          required: true,
          admin: { width: "50%" },
          options: [
            { label: "District", value: "district" },
            { label: "State", value: "state" },
            { label: "Zonal", value: "zonal" },
            { label: "National", value: "national" },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "startDate", type: "date", admin: { width: "33%", date: { pickerAppearance: "dayOnly" } } },
        { name: "endDate", type: "date", admin: { width: "33%", date: { pickerAppearance: "dayOnly" } } },
        {
          name: "status",
          type: "select",
          required: true,
          defaultValue: "upcoming",
          admin: { width: "34%" },
          options: [
            { label: "Upcoming", value: "upcoming" },
            { label: "Ongoing", value: "ongoing" },
            { label: "Completed", value: "completed" },
          ],
        },
      ],
    },
    { name: "venue", type: "text", ...L },
    { name: "summary", type: "textarea", ...L },
    { name: "body", type: "richText", ...L },
    { name: "cover", type: "upload", relationTo: "media" },
    { name: "prospectus", type: "upload", relationTo: "files" },
    slugField("name"),
  ],
};

export const CoachesOfficials: CollectionConfig = {
  slug: "coaches-officials",
  labels: { singular: "Coach / official", plural: "Coaches & officials" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "role", "sport", "state"], group: "Federation" },
  defaultSort: "name",
  access: contentAccess,
  hooks: contentHooks,
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "role",
      type: "select",
      required: true,
      options: [
        { label: "Coach", value: "coach" },
        { label: "Referee / umpire", value: "referee" },
        { label: "Judge", value: "judge" },
        { label: "Technical official", value: "technical" },
      ],
    },
    { name: "sport", type: "relationship", relationTo: "games" },
    { name: "state", type: "text", ...L },
    { name: "photo", type: "upload", relationTo: "media" },
  ],
};
