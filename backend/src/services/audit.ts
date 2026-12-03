import { AuditLog } from "../models/AuditLog.js";
import type { AuthUser } from "../middleware/auth.js";

/** Record who changed what. Never blocks or fails the request that triggered it. */
export async function audit(user: AuthUser | undefined, action: "create" | "update" | "delete", target: string, docId: string, title: string) {
  try {
    await AuditLog.create({ action, target, docId, title: title.slice(0, 200), user: user?.id ?? null, userEmail: user?.email ?? "system" });
  } catch (err) {
    console.error("[audit] write failed", err);
  }
}

/** A readable title for a document, for the audit log. */
export function titleOf(doc: Record<string, any>, field: string): string {
  const v = doc?.[field] ?? doc?.title ?? doc?.name ?? doc?.filename;
  if (v && typeof v === "object") return v.en ?? v.hi ?? "";
  return v ? String(v) : String(doc?._id ?? doc?.id ?? "");
}
