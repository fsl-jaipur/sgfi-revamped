"use server";

import { headers } from "next/headers";
import { BACKEND_URL } from "@/lib/cms";
import { CONTACT_LIMITS, validateContact, type ContactState, type ContactValues } from "@/lib/contact";

// Validates, then forwards to the backend (POST /api/contact), which applies the
// honeypot, its own validation, the per-IP rate limit and sends the email.

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const read = (k: keyof ContactValues) => String(form.get(k) ?? "").slice(0, CONTACT_LIMITS[k]);
  const values: ContactValues = { name: read("name"), email: read("email"), phone: read("phone"), subject: read("subject"), message: read("message") };
  const website = String(form.get("website") ?? "");
  if (website.trim()) return { status: "sent" };

  const errors = validateContact(values);
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim();
  try {
    const res = await fetch(`${BACKEND_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(ip ? { "X-Forwarded-For": ip } : {}) },
      body: JSON.stringify({ ...values, website }),
      cache: "no-store",
    });
    if (res.status === 429) return { status: "rate", values };
    if (res.status === 400) {
      const body = (await res.json()) as { errors?: ReturnType<typeof validateContact> };
      return { status: "invalid", errors: body.errors ?? {}, values };
    }
    if (!res.ok) return { status: "failed", values };
    return { status: "sent" };
  } catch {
    return { status: "failed", values };
  }
}
