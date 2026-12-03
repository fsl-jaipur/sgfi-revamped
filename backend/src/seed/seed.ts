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
import { uploadRoot } from "../middleware/upload.js";
import {
  Championship, Game, GalleryAlbum, Homepage, Leadership, Media, News, Page, SiteSettings, StateAssociation, Testimonial, User,
} from "../models/index.js";
import data from "./data.json" with { type: "json" };

type Dict = typeof data.en;
type SportKey = keyof Dict["sports"];
const TODO = (what: string) => `[SGFI to provide: ${what}]`;
const imagesDir = path.resolve(process.env.SEED_IMAGES_DIR ?? "../frontend/public/images");
const log = (m: string) => console.log(`[seed] ${m}`);

async function image(publicPath: string, en: string, hi?: string) {
  const rel = publicPath.replace(/^\/images\//, "");
  const base = path.basename(rel);
  const existing = await Media.findOne({ "seedKey": rel }).lean();
  if (existing) return existing._id;
  const buf = await fs.readFile(path.join(imagesDir, rel));
  const ext = path.extname(base);
  const filename = `${path.basename(base, ext)}-${crypto.randomBytes(3).toString("hex")}${ext}`;
  await fs.writeFile(path.join(uploadRoot, "media", filename), buf);
  const { width, height } = imageSize(buf);
  const mime = ext === ".png" ? "image/png" : "image/jpeg";
  const doc = await Media.create({ filename, mimeType: mime, filesize: buf.length, width, height, alt: { en, hi }, seedKey: rel });
  return doc._id;
}

async function upsert(model: mongoose.Model<any>, where: Record<string, unknown>, doc: Record<string, unknown>) {
  const found = await model.findOne(where).lean();
  if (found) return (found as { _id: mongoose.Types.ObjectId })._id;
  const created = await model.create(doc);
  return created._id as mongoose.Types.ObjectId;
}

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
  }

  // ── Media ─────────────────────────────────────────────────────────────────
  const hero = await image(data.media.hero, data.media.heroAlt, "SGFI कार्यक्रम में स्कूल बास्केटबॉल मैच खेलते विद्यार्थी");
  const cricket = await image(data.media.heroSecondary, "A young cricketer batting during an SGFI school tournament");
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
  const icons = new Map<string, string | null>(data.sports.map((s) => [s.key, s.icon]));
  const games: Record<string, mongoose.Types.ObjectId> = {};
  for (const [i, key] of (data.registrationSports as SportKey[]).entries()) {
    const icon = icons.get(key);
    games[key] = await upsert(Game, { slug: key }, {
      name: { en: en.sports[key], hi: hi.sports[key] },
      slug: key,
      pillar: PILLAR[key],
      icon: icon ? await image(`/images/sports/${icon}`, `${en.sports[key]} icon`, `${hi.sports[key]} आइकन`) : null,
      description: { en: TODO(`a short description of ${en.sports[key]} at SGFI`), hi: TODO(`${hi.sports[key]} का संक्षिप्त विवरण`) },
      featured: icons.has(key),
      order: i,
    });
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
  });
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
  await upsert(GalleryAlbum, { slug: "sgfi-events" }, {
    title: { en: "SGFI events", hi: "SGFI के आयोजन" },
    slug: "sgfi-events",
    event: { en: TODO("event name and year for these photos"), hi: TODO("इन तस्वीरों का आयोजन और वर्ष") },
    images: gallery.map((image) => ({ image })),
  });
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
  log("homepage");
}

await connectDb();
try {
  await seed();
  log("done");
} finally {
  await disconnectDb();
}
