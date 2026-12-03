import type { GlobalConfig } from "payload";
import { anyone, isAdmin, isStaff } from "./access";
import { globalAfterChange } from "./hooks";

const L = { localized: true } as const;

/** Homepage content. Editors may change it. */
export const Homepage: GlobalConfig = {
  slug: "homepage",
  label: "Homepage",
  admin: { group: "Content" },
  access: { read: anyone, update: isStaff },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          fields: [
            { name: "heroImage", type: "upload", relationTo: "media", required: true },
            { name: "heroEyebrow", type: "text", ...L },
            { name: "headline", type: "text", required: true, ...L },
            { name: "heroBody", type: "textarea", ...L },
          ],
        },
        {
          label: "Stats",
          fields: [
            {
              name: "stats",
              type: "array",
              minRows: 4,
              maxRows: 4,
              admin: { description: "Exactly four figures. Use only numbers SGFI has verified." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "value", type: "text", required: true, admin: { width: "30%", placeholder: "4000+" } },
                    { name: "label", type: "text", required: true, ...L, admin: { width: "70%" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Featured",
          fields: [
            { name: "featuredChampionships", type: "relationship", relationTo: "championships", hasMany: true, maxRows: 3 },
            {
              name: "achievements",
              type: "array",
              maxRows: 6,
              fields: [
                { name: "title", type: "text", required: true, ...L },
                { name: "detail", type: "textarea", ...L },
              ],
            },
            {
              name: "partners",
              type: "array",
              fields: [
                { name: "name", type: "text", required: true },
                { name: "logo", type: "upload", relationTo: "media" },
                { name: "url", type: "text" },
              ],
            },
          ],
        },
      ],
    },
  ],
};

/** Contact details and links used across the site. Admins only. */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site settings",
  admin: { group: "Admin", hidden: ({ user }) => user?.role !== "admin" },
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    {
      type: "row",
      fields: [
        { name: "phone", type: "text", required: true, admin: { width: "50%" } },
        { name: "whatsapp", type: "text", required: true, admin: { width: "50%", description: "With country code, e.g. +91 88902 72222" } },
      ],
    },
    { name: "email", type: "email", required: true },
    { name: "address", type: "textarea", ...L },
    {
      name: "mapQuery",
      type: "text",
      admin: { description: "Place or address searched on Google Maps for the contact-page map." },
    },
    { name: "facebook", type: "text" },
    { name: "instagram", type: "text" },
    { name: "youtube", type: "text" },
    {
      name: "contactRecipients",
      type: "text",
      admin: { description: "Where contact-form messages are emailed (comma-separated). Defaults to the email above." },
    },
  ],
};
