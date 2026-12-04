"use server";

import { headers } from "next/headers";
import { BACKEND_URL } from "@/lib/cms";
import type { Locale } from "@/i18n/config";
import type { VerifyHit } from "@/lib/types";
import { RECORD_ID } from "@/lib/records";

// Player Record search: exact Player ID or Certificate ID → GET /api/public/verify/:id.
// The backend returns public fields only and rate-limits per visitor.

export type VerifyResult = { status: "found"; hit: VerifyHit } | { status: "notFound" | "invalid" | "rate" | "failed" };

export async function lookupRecord(rawId: string, locale: Locale): Promise<VerifyResult> {
  const id = String(rawId ?? "").trim().toUpperCase();
  if (!RECORD_ID.test(id)) return { status: "invalid" };
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
  try {
    const res = await fetch(`${BACKEND_URL}/api/public/verify/${encodeURIComponent(id)}?locale=${locale === "hi" ? "hi" : "en"}`, {
      headers: ip ? { "X-Forwarded-For": ip } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 404) return { status: "notFound" };
    if (res.status === 400) return { status: "invalid" };
    if (res.status === 429) return { status: "rate" };
    if (!res.ok) return { status: "failed" };
    return { status: "found", hit: (await res.json()) as VerifyHit };
  } catch {
    return { status: "failed" };
  }
}
