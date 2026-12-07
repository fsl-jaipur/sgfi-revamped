/* Seeds the database with the content the Phase 0 site had (src/seed/data.json,
 * a snapshot of the old dictionaries and site.ts), so the site reads everything
 * from the API. Safe to re-run: existing items (matched by slug / filename /
 * key) are left alone. Missing content is seeded as "[SGFI to provide: …]".
 *
 *   npm run seed
 *
 * Images are copied from SEED_IMAGES_DIR (default ../frontend/public/images).
 */
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { imageSize } from "image-size";
import { connectDb, disconnectDb } from "../db/connect.js";
import { removeUpload, saveUpload, useCloudinary } from "../services/storage.js";
import {
  Championship, Game, GalleryAlbum, Homepage, Leadership, Media, News, Page, SiteSettings, StateAssociation, Testimonial, User,
} from "../models/index.js";
import data from "./data.json" with { type: "json" };
import photos from "./photos.json" with { type: "json" };

type Dict = typeof data.en;
type SportKey = keyof Dict["sports"];
const TODO = (what: string) => `[SGFI to provide: ${what}]`;
const imagesDir = path.resolve(process.env.SEED_IMAGES_DIR ?? "../frontend/public/images");
const log = (m: string) => console.log(`[seed] ${m}`);

/** SPL format cards, English and Hindi side by side (data.json → en/hi.spl.stages). */
function splStages() {
  const h = data.hi.spl.stages;
  return data.en.spl.stages.map((s, i) => ({
    label: { en: s.label, hi: h[i]?.label },
    title: { en: s.title, hi: h[i]?.title },
    body: { en: s.body, hi: h[i]?.body },
  }));
}

type PhotoInfo = { alt: { en: string; hi: string }; credit?: string; creditUrl?: string; legacyKey?: string };
const PHOTOS = photos as unknown as Record<string, PhotoInfo>;

/** Stores an image from SEED_IMAGES_DIR (on Cloudinary when CLOUDINARY_URL is
 *  set, else in UPLOAD_DIR) and records it in Media. Credits and alt text for
 *  stand-in photos come from photos.json. The stored file is replaced, under a
 *  new name since uploads are cached as immutable, when the source file has
 *  changed (e.g. a placeholder swapped for a real photo) or when it was stored
 *  in the other place (e.g. seeded locally, now on Cloudinary). Pages that
 *  link to it keep working because the Media record keeps its id. */
async function image(publicPath: string, en: string, hi?: string) {
  const rel = publicPath.replace(/^\/images\//, "");
  const base = path.basename(rel);
  const info = PHOTOS[rel];
  const buf = await fs.readFile(path.join(imagesDir, rel));
  const ext = path.extname(base);
  const fields = {
    alt: info ? info.alt : { en, hi },
    // null clears a credit left by an earlier stand-in (e.g. once SGFI's own photo replaces it)
    ...(info ? { credit: info.credit ?? null, creditUrl: info.creditUrl ?? null } : {}),
  };
  const existing = await Media.findOne({ seedKey: { $in: [rel, ...(info?.legacyKey ? [info.legacyKey] : [])] } }).lean<{ _id: mongoose.Types.ObjectId; filename: string; filesize?: number; seedKey: string; url?: string; storageId?: string }>();
  const storedHere = existing && Boolean(existing.url) === useCloudinary;
  if (existing && storedHere && existing.filesize === buf.length && existing.seedKey === rel) return existing._id;
  const filename = `${path.basename(base, ext)}-${crypto.randomBytes(3).toString("hex")}${ext}`;
  const stored = await saveUpload("media", filename, buf);
  const { width, height } = imageSize(buf);
  const mime = ext === ".png" ? "image/png" : "image/jpeg";
  const file = { filename, ...stored, mimeType: mime, filesize: buf.length, width, height, seedKey: rel };
  if (existing) {
    await Media.updateOne({ _id: existing._id }, { $set: { ...file, ...fields } });
    await removeUpload("media", existing);
    log(`updated image ${rel}`);
    return existing._id;
  }
  const doc = await Media.create({ ...file, ...fields });
  return doc._id;
}

async function upsert(model: mongoose.Model<any>, where: Record<string, unknown>, doc: Record<string, unknown>) {
  const found = await model.findOne(where).lean();
  if (found) return (found as { _id: mongoose.Types.ObjectId })._id;
  const created = await model.create(doc);
  return created._id as mongoose.Types.ObjectId;
}

const SYMBOL: Record<string, string> = {
  swimming: "pool", tennis: "sports_tennis", wrestling: "sports_martial_arts", judo: "sports_martial_arts",
  yoga: "self_improvement", basketball: "sports_basketball", carrom: "carrom", chess: "chess",
  cricket: "sports_cricket", handball: "sports_handball", badminton: "badminton", baseball: "sports_baseball",
  skating: "roller_skating", athletics: "directions_run", kabaddi: "sports_kabaddi", khokho: "sprint",
  gillidanda: "gilli_danda", langdi: "sports_gymnastics",
};
// Shown in "Games we play" on the homepage: the 12 the old homepage showed plus the traditional games.
const FEATURED = new Set([
  "swimming", "tennis", "wrestling", "yoga", "basketball", "carrom", "chess", "cricket", "handball", "badminton",
  "baseball", "skating", "kabaddi", "khokho", "gillidanda", "langdi",
]);

const PILLAR: Record<string, string> = {
  swimming: "athletics", athletics: "athletics", yoga: "athletics", skating: "athletics",
  tennis: "team", basketball: "team", cricket: "team", handball: "team", badminton: "team", baseball: "team",
  wrestling: "combat", judo: "combat", chess: "mind", carrom: "mind",
  kabaddi: "traditional", khokho: "traditional", gillidanda: "traditional", langdi: "traditional",
};

async function seed() {
  const { en, hi } = data;

  // ── First admin ───────────────────────────────────────────────────────────
  if ((await User.countDocuments()) === 0) {
    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (!email || !password) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first admin.");
    await User.create({ email: email.toLowerCase(), name: "SGFI Admin", role: "admin", passwordHash: await bcrypt.hash(password, 12) });
    log(`created admin ${email}`);
  } else {
    log("users already exist, so SEED_ADMIN_EMAIL was not used (to add or reset an admin: npm run admin)");
  }

  // ── Media ─────────────────────────────────────────────────────────────────
  const hero = await image(data.media.hero, data.media.heroAlt);
  const cricket = await image(data.media.heroSecondary, "A cricket match at a school ground");
  const gallery = [];
  for (const g of data.media.gallery) gallery.push(await image(g.src, g.alt));
  log("media");

  // ── Site settings ─────────────────────────────────────────────────────────
  if (!(await SiteSettings.findOne({ _key: "site-settings" }).lean())) {
    await SiteSettings.create({
      _key: "site-settings",
      phone: data.contact.phone,
      whatsapp: data.contact.whatsapp,
      email: data.contact.email,
      facebook: data.contact.facebook,
      address: { en: TODO("postal address of the SGFI office"), hi: TODO("SGFI कार्यालय का पता") },
    });
  }

  // ── Games ─────────────────────────────────────────────────────────────────
  // Icons are the built-in sport symbols (see SPORT_SYMBOLS in models/Game.ts);
  // an editor can still upload a custom icon image in the admin.
  const games: Record<string, mongoose.Types.ObjectId> = {};
  for (const [i, key] of (data.registrationSports as SportKey[]).entries()) {
    games[key] = await upsert(Game, { slug: key }, {
      name: { en: en.sports[key], hi: hi.sports[key] },
      slug: key,
      pillar: PILLAR[key],
      symbol: SYMBOL[key],
      description: { en: TODO(`a short description of ${en.sports[key]} at SGFI`), hi: TODO(`${hi.sports[key]} का संक्षिप्त विवरण`) },
      featured: FEATURED.has(key),
      order: i,
    });
  }
  // Upgrade databases seeded before the built-in icons existed: set the symbol,
  // drop the old "[SGFI to provide: … icon]" dummy images, feature the
  // traditional games. Runs once per game (only while it has no symbol).
  for (const key of Object.keys(games)) {
    const g = await Game.findOne({ slug: key, symbol: { $in: [null, ""] } }).lean<{ icon?: mongoose.Types.ObjectId | null }>();
    if (!g) continue;
    const icon = g.icon ? await Media.findById(g.icon).lean<{ seedKey?: string }>() : null;
    const dummyIcon = icon?.seedKey?.startsWith("sports/");
    await Game.updateOne({ slug: key }, { $set: { symbol: SYMBOL[key], ...(dummyIcon ? { icon: null } : {}), ...(FEATURED.has(key) ? { featured: true } : {}) } });
  }
  for (const m of await Media.find({ seedKey: /^sports\// }).lean<{ _id: mongoose.Types.ObjectId; filename: string; storageId?: string }[]>()) {
    if (await Game.exists({ icon: m._id })) continue;
    await removeUpload("media", m);
    await Media.deleteOne({ _id: m._id });
  }
  log(`${Object.keys(games).length} games`);

  // ── Championships ─────────────────────────────────────────────────────────
  const spl = await upsert(Championship, { slug: "spl" }, {
    name: { en: en.spl.title, hi: hi.spl.title },
    slug: "spl",
    sport: games.cricket,
    level: "national",
    status: "upcoming",
    venue: { en: TODO("SPL venue"), hi: TODO("SPL स्थल") },
    summary: { en: en.spl.intro, hi: hi.spl.intro },
    body: { en: `${en.spl.p1}\n\n${en.spl.p2}`, hi: `${hi.spl.p1}\n\n${hi.spl.p2}` },
    stages: splStages(),
  });
  // Upgrade: the SPL format used to be hard-coded on the site; it is now a CMS field.
  await Championship.updateOne({ _id: spl, $or: [{ stages: { $exists: false } }, { stages: { $size: 0 } }] }, { $set: { stages: splStages() } });
  log("championships");

  // ── Leadership ────────────────────────────────────────────────────────────
  for (const [i, l] of data.leaders.entries()) {
    const slug = l.name.toLowerCase().replace(/\s+/g, "-");
    await upsert(Leadership, { name: l.name }, {
      name: l.name,
      role: { en: l.role.en, hi: l.role.hi },
      quote: { en: l.quote },
      photo: await image(`/images/leaders/${slug}.jpg`, `${l.name}, ${l.role.en}`, `${l.name}, ${l.role.hi}`),
      order: i,
      committee: false,
    });
  }
  await upsert(Leadership, { name: TODO("Executive Committee member") }, {
    name: TODO("Executive Committee member"),
    role: { en: TODO("role"), hi: TODO("पद") },
    order: 100,
    committee: true,
  });
  log("leadership");

  // ── State associations (old site's list; SGFI to confirm) ─────────────────
  for (const a of data.associations) {
    await upsert(StateAssociation, { affiliationNumber: a.no }, {
      state: { en: a.state }, unitName: { en: a.unit }, affiliationNumber: a.no, region: a.region, head: a.head, active: true,
    });
  }
  log(`${data.associations.length} state associations`);

  // ── Testimonials ──────────────────────────────────────────────────────────
  for (const [i, r] of data.reviews.entries()) {
    await upsert(Testimonial, { name: r.name }, {
      name: r.name, place: { en: r.place }, sport: games[r.sport as SportKey] ?? null, stars: r.stars, text: { en: r.text }, order: i,
    });
  }
  log("testimonials");

  // ── Gallery ───────────────────────────────────────────────────────────────
  // SGFI's own photos (old site backup); the event and year are still to be confirmed.
  const album = {
    title: { en: "SGFI events", hi: "SGFI के आयोजन" },
    slug: "sgfi-events",
    event: { en: TODO("event name and year for these photos"), hi: TODO("इन तस्वीरों का आयोजन और वर्ष") },
    images: gallery.map((image) => ({ image })),
  };
  // A database seeded while the gallery held Wikimedia stand-ins has this album
  // relabelled "School sport across India"; give it its name back.
  await GalleryAlbum.updateOne({ slug: "school-sport-across-india" }, { $set: { title: album.title, slug: album.slug, event: album.event } });
  await upsert(GalleryAlbum, { slug: album.slug }, album);
  log("gallery");

  // ── News: one placeholder so the layout can be reviewed ───────────────────
  await upsert(News, { slug: "placeholder-first-news-post" }, {
    title: { en: TODO("first news post"), hi: TODO("पहला समाचार") },
    slug: "placeholder-first-news-post",
    date: new Date(),
    category: "announcement",
    excerpt: { en: TODO("news summary"), hi: TODO("समाचार सारांश") },
    body: { en: TODO("news article text"), hi: TODO("समाचार का पाठ") },
    cover: cricket,
    status: "published",
  });
  log("news");

  // ── Pages (Markdown) ──────────────────────────────────────────────────────
  const about = (d: Dict) =>
    [d.about.p1, d.about.p2, `## ${d.about.pillarsTitle}`, ...d.about.pillars.flatMap((p) => [`### ${p.title}`, p.body])].join("\n\n");
  const pages = [
    { slug: "about", title: [en.about.title, hi.about.title], intro: [en.about.eyebrow, hi.about.eyebrow], body: [about(en), about(hi)], meta: [en.about.metaDescription, hi.about.metaDescription] },
    {
      slug: "vision-mission",
      title: ["Vision & Mission", "दृष्टि और मिशन"],
      body: [`## Vision\n\n${TODO("SGFI vision statement")}\n\n## Mission\n\n${TODO("SGFI mission statement")}`, `## दृष्टि\n\n${TODO("SGFI का दृष्टि कथन")}\n\n## मिशन\n\n${TODO("SGFI का मिशन कथन")}`],
    },
    { slug: "privacy", title: ["Privacy Policy", "गोपनीयता नीति"], body: [TODO("Privacy Policy text, approved by SGFI's legal adviser"), TODO("गोपनीयता नीति का पाठ")] },
    { slug: "terms", title: ["Terms of Use", "उपयोग की शर्तें"], body: [TODO("Terms of Use text, approved by SGFI's legal adviser"), TODO("उपयोग की शर्तों का पाठ")] },
  ];
  for (const p of pages) {
    const pair = (v?: string[]) => (v ? { en: v[0], hi: v[1] } : undefined);
    await upsert(Page, { slug: p.slug }, { slug: p.slug, title: pair(p.title), intro: pair(p.intro), body: pair(p.body), metaDescription: pair(p.meta), status: "published" });
  }
  log("pages");

  // ── Homepage ──────────────────────────────────────────────────────────────
  if (!(await Homepage.findOne({ _key: "homepage" }).lean())) {
    await Homepage.create({
      _key: "homepage",
      heroImage: hero,
      aboutImage: cricket,
      heroEyebrow: { en: en.home.heroEyebrow, hi: hi.home.heroEyebrow },
      headline: { en: en.home.heroTitle, hi: hi.home.heroTitle },
      heroBody: { en: en.home.heroBody, hi: hi.home.heroBody },
      // Figures from the old site; SGFI to verify.
      stats: data.stats.map((s) => ({ value: s.value, label: { en: en.home.stats[s.key as keyof Dict["home"]["stats"]], hi: hi.home.stats[s.key as keyof Dict["home"]["stats"]] } })),
      featuredChampionships: [spl],
      achievements: [{ title: { en: TODO("achievement"), hi: TODO("उपलब्धि") }, detail: { en: TODO("one line about it"), hi: TODO("एक पंक्ति") } }],
      partners: [],
    });
  }
  await Homepage.updateOne({ _key: "homepage", aboutImage: { $in: [null, undefined] } }, { $set: { aboutImage: cricket } });
  log("homepage");
}

await connectDb();
try {
  await seed();
  log("done");
} finally {
  await disconnectDb();
}
