import type { Request, Response } from "express";
import { CERT_ID, Player, PLAYER_ID } from "../models/Player.js";
import { Result } from "../models/Result.js";
import { Championship } from "../models/Championship.js";
import { Game } from "../models/Game.js";
import type { Locale } from "../services/serialize.js";

// Public athlete records for the site: the Players page, the medal tables
// (Rankings) and the Player Record search. Players are a private collection, so
// these handlers choose exactly which fields leave the server: name, school,
// state and sport, never contact details, date of birth or registration data.

type Doc = Record<string, any>;

const localeOf = (req: Request): Locale => (req.query.locale === "hi" ? "hi" : "en");
const pick = (v: unknown, locale: Locale): string | null => {
  if (!v || typeof v !== "object") return (v as string) ?? null;
  const o = v as { en?: string; hi?: string };
  return (locale === "hi" ? o.hi || o.en : o.en || o.hi) ?? null;
};

/** Names and slugs of the games and championships referenced by a set of docs, by id. */
async function lookups(docs: Doc[], locale: Locale) {
  const ids = (key: string) => [...new Set(docs.map((d) => d[key]).filter(Boolean).map(String))];
  const [games, championships] = await Promise.all([
    Game.find({ _id: { $in: [...ids("sport"), ...ids("game")] } }).select({ name: 1, slug: 1 }).lean(),
    Championship.find({ _id: { $in: ids("championship") } }).select({ name: 1, slug: 1, startDate: 1, level: 1 }).lean(),
  ]);
  const game = new Map((games as Doc[]).map((g) => [String(g._id), { name: pick(g.name, locale), slug: g.slug as string }]));
  const champ = new Map(
    (championships as Doc[]).map((c) => [String(c._id), { name: pick(c.name, locale), slug: c.slug as string, startDate: c.startDate ?? null, level: c.level ?? null }]),
  );
  return { game, champ };
}

function publicPlayer(p: Doc, game: Map<string, unknown>) {
  return { playerId: p.playerId, name: p.name, school: p.school ?? null, state: p.state ?? null, sport: p.sport ? (game.get(String(p.sport)) ?? null) : null };
}

function publicResult(r: Doc, locale: Locale, l: Awaited<ReturnType<typeof lookups>>) {
  return {
    id: String(r._id),
    championship: l.champ.get(String(r.championship)) ?? null,
    game: l.game.get(String(r.game)) ?? null,
    event: pick(r.event, locale),
    position: r.position,
    athleteName: r.athleteName,
    school: r.school ?? null,
    state: r.state ?? null,
    playerId: r.playerId ?? null,
    certificateId: r.certificateId ?? null,
  };
}

/** GET /api/public/players — players whose families agreed to be listed. */
export async function players(req: Request, res: Response) {
  const locale = localeOf(req);
  const docs = (await Player.find({ showOnWebsite: true }).sort({ name: 1 }).limit(2000).lean()) as Doc[];
  const { game } = await lookups(docs, locale);
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
  res.json({ docs: docs.map((p) => publicPlayer(p, game)) });
}

/** GET /api/public/rankings — medal tables by state and by school, from published results. */
export async function rankings(_req: Request, res: Response) {
  const tally = (key: "state" | "school") =>
    Result.aggregate([
      { $match: { status: "published", position: { $in: ["gold", "silver", "bronze"] }, [key]: { $nin: [null, ""] } } },
      {
        $group: {
          _id: { $trim: { input: `$${key}` } },
          gold: { $sum: { $cond: [{ $eq: ["$position", "gold"] }, 1, 0] } },
          silver: { $sum: { $cond: [{ $eq: ["$position", "silver"] }, 1, 0] } },
          bronze: { $sum: { $cond: [{ $eq: ["$position", "bronze"] }, 1, 0] } },
        },
      },
      { $project: { _id: 0, name: "$_id", gold: 1, silver: 1, bronze: 1, total: { $add: ["$gold", "$silver", "$bronze"] } } },
      { $sort: { gold: -1, silver: -1, bronze: -1, name: 1 } },
      { $limit: 100 },
    ]);
  const [states, schools] = await Promise.all([tally("state"), tally("school")]);
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
  res.json({ states, schools });
}

/**
 * GET /api/public/verify/:id — a Player ID (SGFI-RJ-2026-000123) returns the
 * player and their published results; a Certificate ID (CERT-2026-000123)
 * returns the result it was issued for. Exact IDs only, no partial search.
 */
export async function verify(req: Request, res: Response) {
  const locale = localeOf(req);
  const id = String(req.params.id ?? "").trim().toUpperCase();
  res.setHeader("Cache-Control", "no-store");

  if (PLAYER_ID.test(id)) {
    const player = (await Player.findOne({ playerId: id }).lean()) as Doc | null;
    if (!player) return void res.status(404).json({ error: "Not found." });
    const results = (await Result.find({ status: "published", playerId: id }).sort({ createdAt: -1 }).limit(200).lean()) as Doc[];
    const l = await lookups([player, ...results], locale);
    return void res.json({ kind: "player", player: publicPlayer(player, l.game), results: results.map((r) => publicResult(r, locale, l)) });
  }
  if (CERT_ID.test(id)) {
    const result = (await Result.findOne({ status: "published", certificateId: id }).lean()) as Doc | null;
    if (!result) return void res.status(404).json({ error: "Not found." });
    const l = await lookups([result], locale);
    return void res.json({ kind: "certificate", result: publicResult(result, locale, l) });
  }
  res.status(400).json({ error: "invalid" });
}
