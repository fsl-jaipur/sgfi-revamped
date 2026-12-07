import mongoose, { Schema, type SchemaDefinition } from "mongoose";

// A model is declared once as a list of fields. From that one declaration we get:
//   - the Mongoose schema and model                    (this file)
//   - request validation and normalisation             (services/validate.ts)
//   - the public, single-language JSON output          (services/serialize.ts)
//   - the form the admin panel renders                 (GET /api/admin/meta)
// Text fields marked `localized` are stored as { en, hi }; English is required
// when the field is, Hindi falls back to English on the site.

type Base = {
  name: string;
  label: string;
  help?: string;
  required?: boolean;
  /** Filled in by the backend (IDs, references): shown in the admin, never taken from a request. */
  readOnly?: boolean;
};

export type Field =
  | (Base & { type: "text" | "textarea" | "markdown" | "email" | "url"; localized?: boolean; maxLength?: number; pattern?: string; unique?: boolean })
  | (Base & { type: "slug"; from: string })
  | (Base & { type: "number"; min?: number; max?: number; default?: number })
  | (Base & { type: "date" })
  | (Base & { type: "checkbox"; default?: boolean })
  | (Base & { type: "select"; options: { value: string; label: string }[]; default?: string })
  | (Base & { type: "relation"; to: string; many?: boolean })
  | (Base & { type: "upload"; to: "media" | "files" })
  | (Base & { type: "array"; fields: Field[]; min?: number; max?: number });

export type Access = "content" | "admin";

export interface CollectionDef {
  slug: string;
  label: string;
  singular: string;
  group: "Athletes" | "Content" | "Federation" | "Media" | "Admin";
  /** Field shown as the row title in the admin list. */
  titleField: string;
  listColumns: string[];
  fields: Field[];
  defaultSort: string;
  /** Who may write. Reading the public API is always allowed (except `private`). */
  access: Access;
  /** Hidden from the public API (users, audit log). */
  private?: boolean;
  /** Draft / published workflow; the public API returns published only. */
  drafts?: boolean;
  /** Uploads: kind of file accepted. */
  upload?: "image" | "document";
  /** Not editable from the admin panel (audit log). */
  readOnly?: boolean;
  /** Records arrive from the public site (registrations): staff edit and delete, never create. */
  noCreate?: boolean;
  /** Private, but the site shows selected fields (players): changes still refresh the site. */
  publicView?: boolean;
  /** Each record may carry a private photo (services/storage.ts savePrivate), shown only to staff. */
  privatePhoto?: boolean;
  /** Extra public-API filter applied to every list (e.g. active units only). */
  publicFilter?: Record<string, unknown>;
}

export interface GlobalDef {
  slug: string;
  label: string;
  group: "Content" | "Admin";
  access: Access;
  fields: Field[];
}

const LOCALIZED = { en: { type: String, trim: true }, hi: { type: String, trim: true } };

function toSchemaType(f: Field): unknown {
  switch (f.type) {
    case "text":
    case "textarea":
    case "markdown":
    case "email":
    case "url":
      return f.localized ? { type: new Schema(LOCALIZED, { _id: false }), default: undefined } : { type: String, trim: true, unique: f.unique || undefined, sparse: f.unique || undefined };
    case "slug":
      return { type: String, required: true, unique: true, index: true, lowercase: true, trim: true };
    case "number":
      return { type: Number, default: f.default };
    case "date":
      return { type: Date };
    case "checkbox":
      return { type: Boolean, default: f.default ?? false };
    case "select":
      return { type: String, enum: f.options.map((o) => o.value), default: f.default };
    case "relation":
      return f.many ? [{ type: Schema.Types.ObjectId, ref: f.to }] : { type: Schema.Types.ObjectId, ref: f.to, default: null };
    case "upload":
      return { type: Schema.Types.ObjectId, ref: f.to, default: null };
    case "array":
      return [new Schema(toDefinition(f.fields))];
  }
}

export function toDefinition(fields: Field[]): SchemaDefinition {
  return Object.fromEntries(fields.map((f) => [f.name, toSchemaType(f)])) as SchemaDefinition;
}

export const registry = new Map<string, { def: CollectionDef; model: mongoose.Model<any> }>();
export const globalRegistry = new Map<string, { def: GlobalDef; model: mongoose.Model<any> }>();

/** Declare a collection: builds the schema, registers the model and its definition. */
export function defineCollection(def: CollectionDef, extra: SchemaDefinition = {}) {
  const schema = new Schema({ ...toDefinition(def.fields), ...extra }, { timestamps: true });
  if (def.drafts) schema.add({ status: { type: String, enum: ["draft", "published"], default: "draft", index: true } });
  const model = (mongoose.models[def.slug] as mongoose.Model<any>) ?? mongoose.model(def.slug, schema, def.slug);
  registry.set(def.slug, { def, model });
  return model;
}

/** Declare a global (single document, e.g. homepage settings). */
export function defineGlobal(def: GlobalDef) {
  const schema = new Schema({ _key: { type: String, unique: true, default: def.slug }, ...toDefinition(def.fields) }, { timestamps: true });
  const name = `global_${def.slug}`;
  const model = (mongoose.models[name] as mongoose.Model<any>) ?? mongoose.model(name, schema, "globals");
  globalRegistry.set(def.slug, { def, model });
  return model;
}

// Shorthands used by the model files.
export const L = { localized: true } as const;
export const opt = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }));
