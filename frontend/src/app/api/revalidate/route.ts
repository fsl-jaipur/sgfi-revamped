import { revalidatePath, revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { CMS_TAG } from "@/lib/cms";

// Called by the backend after every content change (see backend/src/services/revalidate.ts).
// Clears the cached API responses and regenerates every page on its next visit.

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !same(given, secret)) return Response.json({ ok: false }, { status: 401 });
  revalidateTag(CMS_TAG, { expire: 0 }); // expire now: the next visit gets fresh content
  revalidatePath("/", "layout");
  return Response.json({ ok: true, at: new Date().toISOString() });
}
