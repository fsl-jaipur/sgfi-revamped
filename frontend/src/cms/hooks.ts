import { revalidatePath } from "next/cache";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload";

// Two hooks run on every content change:
//   1. audit  — who changed what, kept in the admin-only "audit-log" collection
//   2. revalidate — regenerate the statically built pages so a publish is live
//      in seconds, without a deploy.
// Scripts (the seed) pass context { skipAudit, disableRevalidate } to opt out.

type Action = "create" | "update" | "delete";

function label(doc: Record<string, unknown>): string {
  for (const key of ["title", "name", "unitName", "district", "state", "filename", "email", "slug"]) {
    const v = doc[key];
    if (typeof v === "string" && v) return v.slice(0, 200);
  }
  return String(doc.id ?? "");
}

async function writeAudit(req: PayloadRequest, action: Action, target: string, docId: string, title: string) {
  if (req.context?.skipAudit) return;
  try {
    await req.payload.create({
      collection: "audit-log",
      data: {
        action,
        target,
        docId,
        title,
        user: req.user?.id ?? null,
        userEmail: (req.user as { email?: string } | null)?.email ?? "system",
      },
      req,
      overrideAccess: true,
    });
  } catch (err) {
    req.payload.logger.error({ err, msg: "audit log write failed" });
  }
}

export function revalidateSite(req: PayloadRequest) {
  if (req.context?.disableRevalidate) return;
  try {
    // Every public page reads from the CMS; the site is small, so refresh it all.
    revalidatePath("/", "layout");
  } catch (err) {
    // Outside a Next request (e.g. a CLI script) there is nothing to revalidate.
    req.payload.logger.warn({ msg: "revalidate skipped", err: String(err) });
  }
}

export const afterChange: CollectionAfterChangeHook = async ({ doc, operation, req, collection }) => {
  await writeAudit(req, operation, collection.slug, String(doc.id), label(doc));
  revalidateSite(req);
  return doc;
};

export const afterDelete: CollectionAfterDeleteHook = async ({ doc, req, collection }) => {
  await writeAudit(req, "delete", collection.slug, String(doc.id), label(doc));
  revalidateSite(req);
  return doc;
};

export const globalAfterChange: GlobalAfterChangeHook = async ({ doc, req, global }) => {
  await writeAudit(req, "update", `global:${global.slug}`, global.slug, global.label?.toString() ?? global.slug);
  revalidateSite(req);
  return doc;
};

/** Hooks every audited, public collection uses. */
export const contentHooks = { afterChange: [afterChange], afterDelete: [afterDelete] };
