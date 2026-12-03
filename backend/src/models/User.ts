import { defineCollection, opt } from "./define.js";

/** CMS staff accounts. Password hashes and lockout state live in extra schema fields. */
export const User = defineCollection(
  {
    slug: "users",
    label: "Users",
    singular: "User",
    group: "Admin",
    titleField: "email",
    listColumns: ["name", "email", "role"],
    defaultSort: "email",
    access: "admin",
    private: true,
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true, unique: true },
      {
        name: "role",
        label: "Role",
        type: "select",
        required: true,
        default: "editor",
        options: opt([["admin", "Admin — everything, including users and settings"], ["editor", "Editor — content only"]]),
      },
    ],
  },
  {
    passwordHash: { type: String, required: true, select: false },
    loginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, default: null, select: false },
  },
);
