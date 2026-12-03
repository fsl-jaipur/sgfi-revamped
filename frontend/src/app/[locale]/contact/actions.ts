"use server";

import { headers } from "next/headers";
import { getPayload } from "payload";
import config from "@payload-config";
import { CONTACT_LIMITS, validateContact, type ContactState, type ContactValues } from "@/lib/contact";

// Simple in-memory rate limit: 3 messages per IP per 10 minutes. Good enough for
// a single Node process; behind several instances, the CDN/WAF rate limit
// described in DEPLOY.md takes over.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return false;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const read = (k: keyof ContactValues) => String(form.get(k) ?? "").slice(0, CONTACT_LIMITS[k]);
  const values: ContactValues = { name: read("name"), email: read("email"), phone: read("phone"), subject: read("subject"), message: read("message") };

  // Honeypot: a field people never see. Bots fill it; pretend success.
  if (String(form.get("website") ?? "").trim()) return { status: "sent" };

  const errors = validateContact(values);
  if (Object.keys(errors).length) return { status: "invalid", errors, values };

  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
  if (rateLimited(ip)) return { status: "rate", values };

  try {
    const payload = await getPayload({ config });
    const settings = await payload.findGlobal({ slug: "site-settings", depth: 0 });
    const to = settings.contactRecipients || process.env.CONTACT_TO || settings.email;
    const rows = [
      ["Name", values.name],
      ["Email", values.email],
      ["Mobile", values.phone || "—"],
      ["Subject", values.subject],
    ];
    await payload.sendEmail({
      to,
      replyTo: values.email,
      subject: `[SGFI website] ${values.subject}: ${values.name}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${values.message}`,
      html: `<table>${rows.map(([k, v]) => `<tr><th align="left">${k}</th><td>${escape(v)}</td></tr>`).join("")}</table><p style="white-space:pre-wrap">${escape(values.message)}</p>`,
    });
    return { status: "sent" };
  } catch (err) {
    console.error("contact form: send failed", err);
    return { status: "failed", values };
  }
}
