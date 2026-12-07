import type { Request, Response } from "express";
import { Championship } from "../models/Championship.js";
import { Entry } from "../models/Entry.js";
import { Player, PLAYER_ID } from "../models/Player.js";
import { normalisePhone } from "./registration.controller.js";
import { referenceOf } from "../services/ids.js";
import { notifyStaff } from "../services/mailer.js";
import { revalidateSite } from "../services/revalidate.js";

// Championship entry from the site (JSON). There are no athlete accounts yet,
// so the family proves who they are with the Player ID and the date of birth
// SGFI holds for that player. A wrong pair gets the same answer whether the ID
// exists or not, and the route is rate-limited (routes/entry.routes.ts).
// Errors come back as codes, which the site shows in English or Hindi.

export type EntryError = "required" | "invalid" | "phone" | "email" | "date" | "notMatched" | "gender" | "age";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DAY = 24 * 60 * 60 * 1000;
const IST = 5.5 * 60 * 60 * 1000;

/** Entries close at the end of the deadline day, India time. */
export const entriesClosed = (deadline: Date | null | undefined, now = Date.now()) => Boolean(deadline) && now >= new Date(deadline!).getTime() + DAY - IST;

/** Whether a championship takes entries right now. */
export const acceptsEntries = (c: { entriesOpen?: boolean; entryDeadline?: Date | null; status?: string; categories?: unknown[] }) =>
  Boolean(c.entriesOpen) && c.status !== "completed" && !entriesClosed(c.entryDeadline) && (c.categories?.length ?? 0) > 0;

const ymd = (d: unknown) => (d ? new Date(d as string).toISOString().slice(0, 10) : "");

export async function submit(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>;
  if (String(body.website ?? "").trim()) return void res.status(201).json({ ok: true, reference: null });

  const s = (k: string, max = 120) => String(body[k] ?? "").trim().slice(0, max);
  const v = {
    championship: s("championship", 100),
    category: s("category", 24),
    playerId: s("playerId", 24).toUpperCase(),
    dob: s("dob", 10),
    phone: normalisePhone(s("phone", 20)),
    email: s("email").toLowerCase(),
  };
  const errors: Partial<Record<keyof typeof v, EntryError>> = {};
  for (const k of ["championship", "category", "playerId", "dob", "phone"] as const) if (!v[k]) errors[k] = "required";
  if (v.playerId && !PLAYER_ID.test(v.playerId)) errors.playerId = "invalid";
  if (v.dob && !/^\d{4}-\d{2}-\d{2}$/.test(v.dob)) errors.dob = "date";
  if (v.phone && !/^[6-9]\d{9}$/.test(v.phone)) errors.phone = "phone";
  if (v.email && !EMAIL.test(v.email)) errors.email = "email";
  if (Object.keys(errors).length) return void res.status(400).json({ error: "invalid", errors });

  const champ = (await Championship.findOne({ slug: v.championship }).lean()) as Record<string, any> | null;
  if (!champ || !acceptsEntries(champ)) return void res.status(409).json({ error: "closed" });
  const category = (champ.categories as Record<string, any>[]).find((c) => String(c._id) === v.category);
  if (!category) return void res.status(400).json({ error: "invalid", errors: { category: "invalid" } });

  const player = (await Player.findOne({ playerId: v.playerId }).lean()) as Record<string, any> | null;
  if (!player || !player.dob || ymd(player.dob) !== v.dob) {
    return void res.status(400).json({ error: "invalid", errors: { playerId: "notMatched" } });
  }
  if ((category.gender === "boys" && player.gender !== "male") || (category.gender === "girls" && player.gender !== "female")) {
    return void res.status(400).json({ error: "invalid", errors: { category: "gender" } });
  }
  if (category.bornOnOrAfter && ymd(player.dob) < ymd(category.bornOnOrAfter)) {
    return void res.status(400).json({ error: "invalid", errors: { category: "age" } });
  }

  const existing = (await Entry.findOne({
    championship: champ._id,
    categoryId: String(category._id),
    playerId: v.playerId,
    status: { $in: ["pending", "confirmed"] },
  }).lean()) as Record<string, any> | null;
  if (existing) return void res.status(409).json({ error: "duplicate", reference: existing.reference });

  const entry = await Entry.create({
    status: "pending",
    championship: champ._id,
    category: category.name?.en ?? "",
    categoryId: String(category._id),
    playerId: v.playerId,
    name: player.name,
    school: player.school,
    state: player.state,
    phone: v.phone,
    email: v.email || undefined,
  });
  const reference = referenceOf("ENT", entry._id);
  await Entry.updateOne({ _id: entry._id }, { $set: { reference } });
  revalidateSite();

  notifyStaff({
    subject: `New entry ${reference}: ${player.name}, ${champ.name?.en} (${category.name?.en})`,
    adminPath: "entries/",
    replyTo: v.email || undefined,
    rows: [
      ["Reference", reference],
      ["Championship", champ.name?.en ?? ""],
      ["Category", category.name?.en ?? ""],
      ["Athlete", `${player.name} (${v.playerId})`],
      ["School / state", `${player.school ?? "—"} / ${player.state ?? "—"}`],
      ["Contact", `${v.phone}${v.email ? `, ${v.email}` : ""}`],
    ],
  }).catch((err) => console.error("[entry] notification failed", err));

  res.status(201).json({ ok: true, reference });
}
