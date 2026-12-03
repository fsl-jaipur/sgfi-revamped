import type { CollectionConfig } from "payload";
import { anyone, isAdmin, isAdminField, isAdminUser, isStaff, nobody } from "../access";
import { contentHooks } from "../hooks";

export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    tokenExpiration: 60 * 60 * 8, // one working day
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "role"],
    group: "Admin",
    hidden: ({ user }) => !isAdminUser(user),
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: isAdmin,
    delete: isAdmin,
    // Editors can open and update their own account (e.g. change password) only.
    read: ({ req }) => (isAdminUser(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) => (isAdminUser(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
  },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        { label: "Admin — everything, including users and settings", value: "admin" },
        { label: "Editor — content only", value: "editor" },
      ],
      access: { create: isAdminField, update: isAdminField },
      saveToJWT: true,
    },
  ],
  hooks: {
    beforeChange: [
      // The very first account (created from /admin on an empty database) is an admin.
      async ({ data, operation, req }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", req, overrideAccess: true });
          if (totalDocs === 0) data.role = "admin";
        }
        return data;
      },
    ],
  },
};

export const AuditLog: CollectionConfig = {
  slug: "audit-log",
  labels: { singular: "Audit entry", plural: "Audit log" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["createdAt", "userEmail", "action", "target", "title"],
    group: "Admin",
    hidden: ({ user }) => !isAdminUser(user),
    description: "Every create, update and delete made in the CMS. Read-only.",
  },
  defaultSort: "-createdAt",
  access: { read: isAdmin, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: "action", type: "select", required: true, options: ["create", "update", "delete"], index: true },
    { name: "target", type: "text", required: true, index: true, admin: { description: "Collection or global" } },
    { name: "docId", type: "text" },
    { name: "title", type: "text" },
    { name: "user", type: "relationship", relationTo: "users" },
    { name: "userEmail", type: "text", index: true },
  ],
  timestamps: true,
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Image", plural: "Media library" },
  admin: { group: "Media", defaultColumns: ["filename", "alt", "updatedAt"] },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  hooks: contentHooks,
  upload: {
    // Local disk in development. Staging/production use object storage (see DEPLOY.md).
    staticDir: "media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"],
    // Originals are kept; next/image makes the AVIF/WebP sizes on request.
    imageSizes: [{ name: "thumb", width: 400, height: 300, position: "centre" }],
    adminThumbnail: "thumb",
    focalPoint: true,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      localized: true,
      admin: { description: "Describe the photo for people who can't see it (WCAG). Required." },
    },
    { name: "credit", type: "text", admin: { description: "Photographer, if known" } },
  ],
};

export const Files: CollectionConfig = {
  slug: "files",
  labels: { singular: "Document", plural: "Documents (PDF)" },
  admin: { group: "Media", useAsTitle: "title", defaultColumns: ["title", "filename", "updatedAt"] },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  hooks: contentHooks,
  upload: {
    staticDir: "files",
    mimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
  },
  fields: [{ name: "title", type: "text", required: true, localized: true }],
};
