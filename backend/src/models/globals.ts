import { defineGlobal, L } from "./define.js";

/** Homepage content. Editors may change it. */
export const Homepage = defineGlobal({
  slug: "homepage",
  label: "Homepage",
  group: "Content",
  access: "content",
  fields: [
    { name: "heroImage", label: "Hero image", type: "upload", to: "media", required: true },
    { name: "aboutImage", label: "About-section image", type: "upload", to: "media", help: "Shown beside the short 'About SGFI' text near the end of the homepage" },
    { name: "heroEyebrow", label: "Hero eyebrow", type: "text", ...L },
    { name: "headline", label: "Headline", type: "text", required: true, ...L },
    { name: "heroBody", label: "Hero text", type: "textarea", ...L },
    {
      name: "stats",
      label: "Stats",
      type: "array",
      min: 4,
      max: 4,
      help: "Exactly four figures. Use only numbers SGFI has verified.",
      fields: [
        { name: "value", label: "Value", type: "text", required: true },
        { name: "label", label: "Label", type: "text", required: true, ...L },
      ],
    },
    { name: "featuredChampionships", label: "Featured championships", type: "relation", to: "championships", many: true },
    {
      name: "achievements",
      label: "Achievements",
      type: "array",
      max: 6,
      fields: [
        { name: "title", label: "Title", type: "text", required: true, ...L },
        { name: "detail", label: "Detail", type: "textarea", ...L },
      ],
    },
    {
      name: "partners",
      label: "Partners",
      type: "array",
      fields: [
        { name: "name", label: "Name", type: "text", required: true },
        { name: "logo", label: "Logo", type: "upload", to: "media" },
        { name: "url", label: "Website", type: "url" },
      ],
    },
  ],
});

/** Contact details used across the site. Admins only. */
export const SiteSettings = defineGlobal({
  slug: "site-settings",
  label: "Site settings",
  group: "Admin",
  access: "admin",
  fields: [
    { name: "phone", label: "Phone", type: "text", required: true },
    { name: "whatsapp", label: "WhatsApp", type: "text", required: true, help: "With country code, e.g. +91 88902 72222" },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "address", label: "Office address", type: "textarea", ...L },
    { name: "mapQuery", label: "Map search", type: "text", help: "Place or address searched on Google Maps for the contact-page map." },
    { name: "facebook", label: "Facebook", type: "url" },
    { name: "instagram", label: "Instagram", type: "url" },
    { name: "youtube", label: "YouTube", type: "url" },
    { name: "contactRecipients", label: "Email recipients", type: "text", help: "Who receives contact-form messages and new registrations. Comma-separated. Defaults to the email above." },
  ],
});
