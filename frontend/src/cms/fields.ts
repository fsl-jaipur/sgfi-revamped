import type { Field, TextField } from "payload";

export const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/**
 * URL slug, filled from the English `from` field when left empty. Not localized:
 * /en/news/x/ and /hi/news/x/ are the same article in two languages.
 */
export function slugField(from = "title"): TextField {
  return {
    name: "slug",
    type: "text",
    required: true,
    unique: true,
    index: true,
    admin: {
      position: "sidebar",
      description: "Part of the web address. Lowercase letters, numbers and hyphens. Leave empty to fill from the English title.",
    },
    validate: (value: string | null | undefined) =>
      !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || "Use lowercase letters, numbers and hyphens only.",
    hooks: {
      beforeValidate: [
        ({ value, data, req }) => {
          if (value) return slugify(String(value));
          const source = data?.[from];
          const text = typeof source === "string" ? source : source?.en;
          const slug = text && req.locale !== "hi" ? slugify(String(text)) : "";
          return slug || `item-${Date.now().toString(36)}`;
        },
      ],
    },
  };
}

export const yearField = (required = true): Field => ({
  name: "year",
  type: "number",
  required,
  min: 1990,
  max: 2100,
  admin: { width: "25%" },
});

/** Placeholder marker used for any content SGFI still has to supply. */
export const TODO = (what: string) => `[SGFI to provide: ${what}]`;
