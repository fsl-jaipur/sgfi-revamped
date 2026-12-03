import { defineCollection, opt } from "./define.js";

/** Who changed what. Written by services/audit.ts; read-only for admins. */
export const AuditLog = defineCollection({
  slug: "audit-log",
  label: "Audit log",
  singular: "Audit entry",
  group: "Admin",
  titleField: "title",
  listColumns: ["createdAt", "userEmail", "action", "target", "title"],
  defaultSort: "-createdAt",
  access: "admin",
  private: true,
  readOnly: true,
  fields: [
    { name: "action", label: "Action", type: "select", required: true, options: opt([["create", "Create"], ["update", "Update"], ["delete", "Delete"]]) },
    { name: "target", label: "Collection", type: "text", required: true },
    { name: "docId", label: "Document id", type: "text" },
    { name: "title", label: "Title", type: "text" },
    { name: "user", label: "User", type: "relation", to: "users" },
    { name: "userEmail", label: "User email", type: "text" },
  ],
});
