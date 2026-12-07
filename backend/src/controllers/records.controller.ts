import type { Request, Response } from "express";
import { CERT_ID, Player, PLAYER_ID } from "../models/Player.js";
import { Result } from "../models/Result.js";
import { Championship } from "../models/Championship.js";
import { Game } from "../models/Game.js";
import { Entry } from "../models/Entry.js";
import type { Locale } from "../services/serialize.js";
import { certificatePdf } from "../services/certificate.js";

// Public athlete records for the site: the Players page, the medal tables
// (Rankings), championship participant lists, the Player Record search and
// certificate PDFs. Players are a private collection, so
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
    Championship.find({ _id: { $in: ids("championship") } }).select({ name: 1, slug: 1, startDate: 1, endDate: 1, level: 1, venue: 1 }).lean(),
  ]);
  const game = new Map((games as Doc[]).map((g) => [String(g._id), { name: pick(g.name, locale), slug: g.slug as string }]));
  const champ = new Map(
    (championships as Doc[]).map((c) => [
      String(c._id),
      { name: pick(c.name, locale), slug: c.slug as string, startDate: c.startDate ?? null, endDate: c.endDate ?? null, level: c.level ?? null, venue: pick(c.venue, locale) },
    ]),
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
    ageGroup: r.ageGroup ?? null,
    gender: r.gender ?? null,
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

const MEDALS = ["gold", "silver", "bronze"];
const LEVELS = ["district", "state", "zonal", "national"];
const tallyFields = {
  gold: { $sum: { $cond: [{ $eq: ["$position", "gold"] }, 1, 0] } },
  silver: { $sum: { $cond: [{ $eq: ["$position", "silver"] }, 1, 0] } },
  bronze: { $sum: { $cond: [{ $eq: ["$position", "bronze"] }, 1, 0] } },
};
const ranked = [
  { $addFields: { total: { $add: ["$gold", "$silver", "$bronze"] } } },
  { $sort: { gold: -1, silver: -1, bronze: -1, name: 1 } },
  { $limit: 100 },
] as const;

/**
 * GET /api/public/rankings?game=<slug>&ageGroup=&gender=&level=&locale= —
 * medal tables by state, school and athlete, counted from published results,
 * optionally for one sport, age group, gender or championship level. `filters`
 * lists the values that exist, for the site's filter menus.
 */
export async function rankings(req: Request, res: Response) {
  const locale = localeOf(req);
  const q = (k: string) => (typeof req.query[k] === "string" ? (req.query[k] as string).trim() : "");
  const match: Doc = { status: "published", position: { $in: MEDALS } };
  if (q("game")) match.game = (await Game.findOne({ slug: q("game") }).select({ _id: 1 }).lean())?._id ?? null;
  if (q("ageGroup")) match.ageGroup = q("ageGroup");
  if (["boys", "girls", "mixed"].includes(q("gender"))) match.gender = q("gender");
  if (LEVELS.includes(q("level"))) match.championship = { $in: (await Championship.find({ level: q("level") }).select({ _id: 1 }).lean()).map((c) => c._id) };

  const byText = (key: "state" | "school") =>
    Result.aggregate([
      { $match: { ...match, [key]: { $nin: [null, ""] } } },
      { $group: { _id: { $trim: { input: `$${key}` } }, ...tallyFields } },
      { $project: { _id: 0, name: "$_id", gold: 1, silver: 1, bronze: 1 } },
      ...ranked,
    ]);
  // Athletes: by Player ID when the result has one, else by name and school.
  const athletes = Result.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $ifNull: ["$playerId", { $concat: ["$athleteName", "|", { $ifNull: ["$school", ""] }] }] },
        name: { $last: "$athleteName" },
        playerId: { $last: "$playerId" },
        state: { $last: "$state" },
        ...tallyFields,
      },
    },
    { $project: { _id: 0, name: 1, playerId: { $ifNull: ["$playerId", null] }, state: { $ifNull: ["$state", null] }, gold: 1, silver: 1, bronze: 1 } },
    ...ranked,
  ]);
  const published = { status: "published" };
  const [states, schools, athleteRows, gameIds, ageGroups, genders, champIds] = await Promise.all([
    byText("state"),
    byText("school"),
    athletes,
    Result.distinct("game", published),
    Result.distinct("ageGroup", published),
    Result.distinct("gender", published),
    Result.distinct("championship", published),
  ]);
  const [games, levels] = await Promise.all([
    Game.find({ _id: { $in: gameIds } }).select({ name: 1, slug: 1 }).sort({ slug: 1 }).lean(),
    Championship.distinct("level", { _id: { $in: champIds } }),
  ]);
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
  res.json({
    states,
    schools,
    athletes: athleteRows,
    filters: {
      games: (games as Doc[]).map((g) => ({ slug: g.slug, name: pick(g.name, locale) })),
      ageGroups: (ageGroups as string[]).filter(Boolean).sort(),
      genders: (genders as string[]).filter(Boolean),
      levels: LEVELS.filter((l) => (levels as string[]).includes(l)),
    },
  });
}

/**
 * GET /api/public/championships/:slug/participants?locale= — confirmed entries
 * by category. Every athlete is counted; names (with school and state) are
 * listed only for players whose families agreed to be shown on the site.
 */
export async function participants(req: Request, res: Response) {
  const locale = localeOf(req);
  const champ = (await Championship.findOne({ slug: String(req.params.slug) }).select({ categories: 1 }).lean()) as Doc | null;
  if (!champ) return void res.status(404).json({ error: "Not found." });
  const entries = (await Entry.find({ championship: champ._id, status: "confirmed" }).sort({ name: 1 }).lean()) as Doc[];
  const listed = new Set(
    ((await Player.find({ playerId: { $in: entries.map((e) => e.playerId) }, showOnWebsite: true }).select({ playerId: 1 }).lean()) as Doc[]).map((p) => p.playerId),
  );
  const categories = ((champ.categories ?? []) as Doc[]).map((c) => {
    const inCategory = entries.filter((e) => e.categoryId === String(c._id));
    return {
      id: String(c._id),
      name: pick(c.name, locale),
      total: inCategory.length,
      athletes: inCategory.filter((e) => listed.has(e.playerId)).map((e) => ({ name: e.name, school: e.school ?? null, state: e.state ?? null })),
    };
  });
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
  res.json({ categories: categories.filter((c) => c.total > 0) });
}

/** GET /api/public/certificates/:id — the certificate PDF of a published result (…/CERT-2026-000123.pdf also works). */
export async function certificate(req: Request, res: Response) {
  const id = String(req.params.id ?? "").trim().toUpperCase().replace(/\.PDF$/, "");
  if (!CERT_ID.test(id)) return void res.status(400).json({ error: "invalid" });
  const r = (await Result.findOne({ status: "published", certificateId: id }).lean()) as Doc | null;
  if (!r) return void res.status(404).json({ error: "Not found." });
  const l = await lookups([r], "en");
  const champ = l.champ.get(String(r.championship));
  const pdf = await certificatePdf({
    certificateId: id,
    athleteName: r.athleteName,
    school: r.school ?? null,
    state: r.state ?? null,
    playerId: r.playerId ?? null,
    position: r.position,
    game: l.game.get(String(r.game))?.name ?? null,
    event: pick(r.event, "en"),
    ageGroup: r.ageGroup ?? null,
    gender: r.gender ?? null,
    championship: champ?.name ?? null,
    venue: champ?.venue ?? null,
    startDate: champ?.startDate ?? null,
    endDate: champ?.endDate ?? null,
  });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="SGFI-${id}.pdf"`);
  res.setHeader("Cache-Control", "public, max-age=300");
  res.send(Buffer.from(pdf));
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
