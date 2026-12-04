"use server";

import { headers } from "next/headers";
import { BACKEND_URL } from "@/lib/cms";

// Forwards a registration (fields + optional photo) to the backend
// (POST /api/registrations), which validates it again, applies the honeypot and
// the per-IP rate limit, stores it for the admin panel and emails SGFI.

export type RegisterErrorCode = "required" | "invalid" | "phone" | "email" | "date" | "terms" | "photo";
export type RegisterResult =
  | { status: "sent"; reference: string | null }
  | { status: "invalid"; errors: Record<string, RegisterErrorCode> }
  | { status: "rate" }
  | { status: "failed" };

const FIELDS = ["fullName", "dob", "gender", "school", "board", "sport", "state", "district", "guardianName", "guardianPhone", "email", "terms", "website"];
const MAX_PHOTO = 2 * 1024 * 1024;

export async function sendRegistration(form: FormData): Promise<RegisterResult> {
  const out = new FormData();
  for (const k of FIELDS) out.append(k, String(form.get(k) ?? "").slice(0, 200));
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PHOTO || !["image/jpeg", "image/png"].includes(photo.type)) return { status: "invalid", errors: { photo: "photo" } };
    out.append("photo", photo, photo.name);
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
  try {
    const res = await fetch(`${BACKEND_URL}/api/registrations`, {
      method: "POST",
      body: out,
      headers: ip ? { "X-Forwarded-For": ip } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status === 429) return { status: "rate" };
    if (res.status === 400) {
      const body = (await res.json().catch(() => ({}))) as { errors?: Record<string, RegisterErrorCode> };
      return { status: "invalid", errors: body.errors ?? {} };
    }
    if (!res.ok) return { status: "failed" };
    const body = (await res.json()) as { reference?: string | null };
    return { status: "sent", reference: body.reference ?? null };
  } catch {
    return { status: "failed" };
  }
}
