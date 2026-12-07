"use server";

import { headers } from "next/headers";
import { BACKEND_URL } from "@/lib/cms";

// Forwards a championship entry to the backend (POST /api/entries), which checks
// the Player ID against the date of birth, the category's age and gender rules
// and the deadline, applies the per-IP limit, stores the entry and emails SGFI.

export type EntryErrorCode = "required" | "invalid" | "phone" | "email" | "date" | "notMatched" | "gender" | "age";
export type EntryResult =
  | { status: "sent"; reference: string | null }
  | { status: "invalid"; errors: Record<string, EntryErrorCode> }
  | { status: "duplicate"; reference: string | null }
  | { status: "closed" | "rate" | "failed" };

const FIELDS = ["championship", "category", "playerId", "dob", "phone", "email", "website"] as const;

export async function sendEntry(form: FormData): Promise<EntryResult> {
  const body = Object.fromEntries(FIELDS.map((k) => [k, String(form.get(k) ?? "").slice(0, 120)]));
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
  try {
    const res = await fetch(`${BACKEND_URL}/api/entries`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", ...(ip ? { "X-Forwarded-For": ip } : {}) },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    if (res.status === 429) return { status: "rate" };
    const json = (await res.json().catch(() => ({}))) as { error?: string; errors?: Record<string, EntryErrorCode>; reference?: string | null };
    if (res.status === 400) return { status: "invalid", errors: json.errors ?? {} };
    if (res.status === 409) return json.error === "duplicate" ? { status: "duplicate", reference: json.reference ?? null } : { status: "closed" };
    if (!res.ok) return { status: "failed" };
    return { status: "sent", reference: json.reference ?? null };
  } catch {
    return { status: "failed" };
  }
}
