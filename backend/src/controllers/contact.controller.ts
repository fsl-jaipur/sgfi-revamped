import type { Request, Response } from "express";
import { SiteSettings } from "../models/globals.js";
import { sendMail } from "../services/mailer.js";
import { env } from "../config/env.js";

// Public contact form. The site's server action posts here; the honeypot,
// validation and rate limit (routes/contact.routes.ts) run on this side.

const LIMITS = { name: 80, email: 120, phone: 15, subject: 40, message: 3000 } as const;
type Key = keyof typeof LIMITS;

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function validateContact(v: Record<Key, string>) {
  const errors: Partial<Record<Key, "required" | "email" | "phone" | "message">> = {};
  if (!v.name) errors.name = "required";
  if (!v.email) errors.email = "required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) errors.email = "email";
  const digits = v.phone.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  if (v.phone && !/^[6-9]\d{9}$/.test(digits)) errors.phone = "phone";
  if (!v.subject) errors.subject = "required";
  if (v.message.length < 10) errors.message = v.message ? "message" : "required";
  return errors;
}

export async function submit(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>;
  // Honeypot: bots fill the hidden "website" field. Pretend it worked.
  if (String(body.website ?? "").trim()) return void res.json({ ok: true });

  const v = Object.fromEntries(
    (Object.keys(LIMITS) as Key[]).map((k) => [k, String(body[k] ?? "").trim().slice(0, LIMITS[k])]),
  ) as Record<Key, string>;
  const errors = validateContact(v);
  if (Object.keys(errors).length) return void res.status(400).json({ error: "invalid", errors });

  const settings = (await SiteSettings.findOne({ _key: "site-settings" }).lean()) as Record<string, any> | null;
  const to = settings?.contactRecipients || env.contactTo || settings?.email;
  if (!to) return void res.status(500).json({ error: "failed" });

  const rows: [string, string][] = [["Name", v.name], ["Email", v.email], ["Mobile", v.phone || "—"], ["Subject", v.subject]];
  try {
    await sendMail({
      to,
      replyTo: v.email,
      subject: `[SGFI website] ${v.subject}: ${v.name}`,
      text: `${rows.map(([k, x]) => `${k}: ${x}`).join("\n")}\n\n${v.message}`,
      html: `<table>${rows.map(([k, x]) => `<tr><th align="left">${k}</th><td>${escape(x)}</td></tr>`).join("")}</table><p style="white-space:pre-wrap">${escape(v.message)}</p>`,
    });
  } catch (err) {
    console.error("[contact] send failed", err);
    return void res.status(502).json({ error: "failed" });
  }
  res.json({ ok: true });
}
