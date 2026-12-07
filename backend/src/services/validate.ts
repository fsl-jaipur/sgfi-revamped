import { Types } from "mongoose";
import type { Field } from "../models/define.js";

// Checks and normalises a request body against a model's field list.
// Returns clean data ready for Mongoose, or field-level error messages keyed
// by path ("title.en", "images.0.image") that the admin form shows inline.

export type Errors = Record<string, string>;

export const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/[^\s]+$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());
const isId = (v: unknown) => typeof v === "string" && Types.ObjectId.isValid(v) && v.length === 24;

function textChecks(f: Extract<Field, { type: "text" | "textarea" | "markdown" | "email" | "url" }>, value: string, path: string, errors: Errors) {
  if (!value) return;
  if (f.maxLength && value.length > f.maxLength) errors[path] = `Keep it under ${f.maxLength} characters.`;
  else if (f.type === "email" && !EMAIL.test(value)) errors[path] = "Enter a valid email address.";
  else if (f.type === "url" && !URL_RE.test(value)) errors[path] = "Enter a full web address starting with https://";
  else if (f.pattern && !new RegExp(f.pattern).test(value)) errors[path] = f.help ?? "This value isn't in the expected format.";
}

function one(f: Field, raw: unknown, path: string, errors: Errors, whole: Record<string, unknown>): unknown {
  switch (f.type) {
    case "text":
    case "textarea":
    case "markdown":
    case "email":
    case "url": {
      if ("localized" in f && f.localized) {
        const obj = (raw && typeof raw === "object" ? raw : { en: raw }) as Record<string, unknown>;
        const en = str(obj.en);
        const hi = str(obj.hi);
        if (f.required && !en) errors[`${path}.en`] = "English is required.";
        textChecks(f, en, `${path}.en`, errors);
        textChecks(f, hi, `${path}.hi`, errors);
        return en || hi ? { en, hi: hi || undefined } : undefined;
      }
      const v = str(raw);
      if (f.required && !v) errors[path] = "This field is required.";
      textChecks(f, v, path, errors);
      return f.type === "email" ? v.toLowerCase() || undefined : v || undefined;
    }
    case "slug": {
      let v = str(raw).toLowerCase();
      if (!v) {
        const src = whole[f.from] as { en?: string } | string | undefined;
        const text = typeof src === "string" ? src : src?.en;
        v = text ? slugify(text) : "";
        if (!v) v = `item-${Date.now().toString(36)}`;
      }
      if (!SLUG.test(v)) errors[path] = "Use lowercase letters, numbers and hyphens only.";
      return v;
    }
    case "number": {
      if (raw === "" || raw == null) {
        if (f.required) errors[path] = "This field is required.";
        return f.default ?? null;
      }
      const n = Number(raw);
      if (!Number.isFinite(n)) errors[path] = "Enter a number.";
      else if (f.min !== undefined && n < f.min) errors[path] = `Must be at least ${f.min}.`;
      else if (f.max !== undefined && n > f.max) errors[path] = `Must be at most ${f.max}.`;
      return n;
    }
    case "date": {
      if (!raw) {
        if (f.required) errors[path] = "This field is required.";
        return null;
      }
      const d = new Date(String(raw));
      if (Number.isNaN(d.getTime())) errors[path] = "Enter a valid date.";
      return d;
    }
    case "checkbox":
      return raw === true || raw === "true" || raw === "on" || raw === 1;
    case "select": {
      const v = str(raw);
      if (!v) {
        if (f.required && !f.default) errors[path] = "Choose an option.";
        return f.default ?? undefined;
      }
      if (!f.options.some((o) => o.value === v)) errors[path] = "Choose one of the listed options.";
      return v;
    }
    case "relation":
      if (f.many) {
        const list = (Array.isArray(raw) ? raw : raw ? [raw] : []).map((x) => (typeof x === "object" && x ? (x as { id?: string }).id : x));
        if (list.some((x) => !isId(x))) errors[path] = "Invalid selection.";
        if (f.required && !list.length) errors[path] = "Choose at least one.";
        return list.filter(isId);
      }
    // falls through for single relations
    case "upload": {
      const id = raw && typeof raw === "object" ? (raw as { id?: string }).id : raw;
      if (!id) {
        if (f.required) errors[path] = f.type === "upload" ? "Upload or choose a file." : "Choose an option.";
        return null;
      }
      if (!isId(id)) errors[path] = "Invalid selection.";
      return id;
    }
    case "array": {
      const rows = Array.isArray(raw) ? raw : [];
      if (f.required && !rows.length) errors[path] = "Add at least one.";
      if (f.min !== undefined && rows.length && rows.length < f.min) errors[path] = `Add at least ${f.min}.`;
      if (f.max !== undefined && rows.length > f.max) errors[path] = `No more than ${f.max}.`;
      return rows.map((row, i) => {
        const r = (row ?? {}) as Record<string, unknown>;
        const clean = validateFields(f.fields, r, errors, `${path}.${i}`);
        // Keep row ids so subdocuments keep their identity across edits.
        if (isId(r.id)) clean._id = r.id;
        return clean;
      });
    }
  }
}

export function validateFields(fields: Field[], body: Record<string, unknown>, errors: Errors = {}, prefix = ""): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    // System fields keep their stored value: leaving the key out means $set doesn't touch it.
    if (f.readOnly) continue;
    const path = prefix ? `${prefix}.${f.name}` : f.name;
    out[f.name] = one(f, body[f.name], path, errors, body);
  }
  return out;
}
