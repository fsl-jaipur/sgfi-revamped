import type { Access, FieldAccess, Where } from "payload";

// Two roles (Blueprint §10):
//   admin  — everything: users, site settings, audit log, content
//   editor — content only (news, gallery, downloads, pages, …)

type MaybeUser = unknown;

export const isAdminUser = (user: MaybeUser) => (user as { role?: string } | null | undefined)?.role === "admin";

export const anyone: Access = () => true;
export const nobody: Access = () => false;
export const isAdmin: Access = ({ req }) => isAdminUser(req.user);
/** Any logged-in staff member (admin or editor). */
export const isStaff: Access = ({ req }) => Boolean(req.user);
export const isAdminField: FieldAccess = ({ req }) => isAdminUser(req.user);

/** Visitors see published documents only; staff also see drafts. */
export const publishedOrStaff: Access = ({ req }): boolean | Where =>
  req.user ? true : { _status: { equals: "published" } };

/** Standard access for a public content collection. */
export const contentAccess = {
  read: anyone,
  create: isStaff,
  update: isStaff,
  delete: isStaff,
};
