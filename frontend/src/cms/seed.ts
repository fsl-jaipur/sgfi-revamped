/* eslint-disable @typescript-eslint/no-explicit-any -- seed data is shaped by hand */
// Seeds the CMS with everything the Phase 0 site had in src/lib/site.ts and the
// dictionaries, so the pages can read from the CMS. Safe to re-run: anything that
// already exists (matched by slug / filename / key) is left alone.
//
//   npm run seed
//
// Content SGFI has not supplied yet is seeded as an obvious placeholder
// "[SGFI to provide: …]". Every one is listed in the Phase 1 PR.
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CollectionSlug, Payload } from "payload";
import en from "../i18n/en";
import hi from "../i18n/hi";
import { associations, contact, leaders, media, registrationSports, reviews, sports, stats } from "../lib/site";
import { TODO } from "./fields";
import { richText } from "./lexical";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public");
const context = { skipAudit: true, disableRevalidate: true };

type Doc = { id: string; [key: string]: any };

async function findOne(payload: Payload, collection: CollectionSlug, where: Record<string, any>): Promise<Doc | null> {
  const res = await payload.find({ collection, where, limit: 1, depth: 0, draft: true, context });
  return (res.docs[0] as Doc) ?? null;
}

/** Create in English, then add the Hindi version of localized fields. */
async function upsert(
  payload: Payload,
  collection: CollectionSlug,
  where: Record<string, any>,
  enData: Record<string, any>,
  hiData?: (created: Doc) => Record<string, any>,
): Promise<Doc> {
  const existing = await findOne(payload, collection, where);
  if (existing) return existing;
  const created = (await payload.create({ collection, data: enData as any, locale: "en", context, draft: false })) as Doc;
  if (hiData) await payload.update({ collection, id: created.id, data: hiData(created) as any, locale: "hi", context });
  return created;
}

async function image(payload: Payload, publicPath: string, alt: string, altHi?: string): Promise<Doc> {
  const filename = path.basename(publicPath);
  const existing = await findOne(payload, "media", { filename: { equals: filename } });
  if (existing) return existing;
  const doc = (await payload.create({
    collection: "media",
    data: { alt },
    filePath: path.join(root, publicPath),
    locale: "en",
    context,
  })) as Doc;
  if (altHi) await payload.update({ collection: "media", id: doc.id, data: { alt: altHi }, locale: "hi", context });
  return doc;
}

const PILLAR: Record<string, string> = {
  swimming: "athletics", athletics: "athletics", yoga: "athletics", skating: "athletics",
  tennis: "team", basketball: "team", cricket: "team", handball: "team", badminton: "team", baseball: "team",
  wrestling: "combat", judo: "combat",
  chess: "mind", carrom: "mind",
  kabaddi: "traditional", khokho: "traditional", gillidanda: "traditional", langdi: "traditional",
};

export async function seed(payload: Payload) {
  const log = (msg: string) => payload.logger.info(`seed: ${msg}`);

  // ── Admin account ─────────────────────────────────────────────────────────
  const { totalDocs: users } = await payload.count({ collection: "users" });
  if (users === 0) {
    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (!email || !password) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first admin.");
    await payload.create({ collection: "users", data: { email, password, name: "SGFI Admin", role: "admin" }, context });
    log(`created admin ${email}`);
  }

  // ── Media ─────────────────────────────────────────────────────────────────
  const hero = await image(payload, media.hero, media.heroAlt, "SGFI कार्यक्रम में स्कूल बास्केटबॉल मैच खेलते विद्यार्थी");
  const cricketImg = await image(payload, media.heroSecondary, "A young cricketer batting during an SGFI school tournament");
  const galleryImgs = [];
  for (const g of media.gallery) galleryImgs.push(await image(payload, g.src, g.alt));
  log("media");

  // ── Site settings ─────────────────────────────────────────────────────────
  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      phone: contact.phone,
      whatsapp: contact.whatsapp,
      email: contact.email,
      facebook: contact.facebook,
      address: TODO("postal address of the SGFI office"),
      mapQuery: "",
    },
    locale: "en",
    context,
  });

  // ── Games ─────────────────────────────────────────────────────────────────
  const homeSports = new Map<string, string | null>(sports.map((s) => [s.key, s.icon]));
  const games: Record<string, Doc> = {};
  for (const [i, key] of registrationSports.entries()) {
    const iconFile = homeSports.get(key);
    const icon = iconFile ? await image(payload, media.sportIcon(iconFile), `${en.sports[key]} icon`, `${hi.sports[key]} आइकन`) : null;
    games[key] = await upsert(
      payload,
      "games",
      { slug: { equals: key } },
      {
        name: en.sports[key],
        slug: key,
        pillar: PILLAR[key],
        icon: icon?.id,
        description: TODO(`a short description of ${en.sports[key]} at SGFI`),
        featured: homeSports.has(key),
        order: i,
      },
      () => ({ name: hi.sports[key], description: TODO(`${hi.sports[key]} का संक्षिप्त विवरण`) }),
    );
  }
  log(`${Object.keys(games).length} games`);

  // ── Championships ─────────────────────────────────────────────────────────
  const spl = await upsert(
    payload,
    "championships",
    { slug: { equals: "spl" } },
    {
      name: en.spl.title,
      slug: "spl",
      sport: games.cricket.id,
      level: "national",
      status: "upcoming",
      venue: TODO("SPL venue"),
      summary: en.spl.intro,
      body: richText(en.spl.p1, en.spl.p2),
    },
    () => ({ name: hi.spl.title, summary: hi.spl.intro, body: richText(hi.spl.p1, hi.spl.p2), venue: TODO("SPL स्थल") }),
  );
  log("championships");

  // ── Leadership ────────────────────────────────────────────────────────────
  for (const [i, l] of leaders.entries()) {
    const photo = await image(payload, media.portrait(l.name), `${l.name}, ${l.role.en}`, `${l.name}, ${l.role.hi}`);
    await upsert(
      payload,
      "leadership",
      { name: { equals: l.name } },
      { name: l.name, role: l.role.en, quote: l.quote, photo: photo.id, order: i, committee: false },
      () => ({ role: l.role.hi }),
    );
  }
  await upsert(payload, "leadership", { name: { equals: TODO("Executive Committee member") } }, {
    name: TODO("Executive Committee member"),
    role: TODO("role"),
    order: 100,
    committee: true,
  });
  log("leadership");

  // ── State associations (old site's list; SGFI to confirm) ─────────────────
  for (const a of associations) {
    await upsert(
      payload,
      "state-associations",
      { affiliationNumber: { equals: a.no } },
      { state: a.state, unitName: a.unit, affiliationNumber: a.no, region: a.region, head: a.head, active: true },
    );
  }
  log(`${associations.length} state associations`);

  // ── Testimonials (were /reviews) ──────────────────────────────────────────
  for (const [i, r] of reviews.entries()) {
    await upsert(
      payload,
      "testimonials",
      { name: { equals: r.name } },
      { name: r.name, place: r.place, sport: games[r.sport]?.id, stars: r.stars, text: r.text, order: i },
    );
  }
  log("testimonials");

  // ── Gallery ───────────────────────────────────────────────────────────────
  await upsert(
    payload,
    "gallery-albums",
    { slug: { equals: "sgfi-events" } },
    {
      title: "SGFI events",
      slug: "sgfi-events",
      event: TODO("event name and year for these photos"),
      images: galleryImgs.map((img) => ({ image: img.id })),
    },
    (doc) => ({ title: "SGFI के आयोजन", images: (doc.images as Doc[]).map((row) => ({ id: row.id, image: row.image })) }),
  );
  log("gallery");

  // ── News: one placeholder so the layout can be reviewed ───────────────────
  await upsert(payload, "news", { slug: { equals: "placeholder-first-news-post" } }, {
    title: TODO("first news post"),
    slug: "placeholder-first-news-post",
    category: "announcement",
    excerpt: TODO("news summary"),
    body: richText(TODO("news article text")),
    cover: cricketImg.id,
    _status: "published",
  });
  log("news");

  // ── Pages ─────────────────────────────────────────────────────────────────
  const aboutBody = (d: typeof en) =>
    richText(d.about.p1, d.about.p2, { h: 2, text: d.about.pillarsTitle }, ...d.about.pillars.flatMap((p) => [{ h: 3 as const, text: p.title }, p.body]));
  const pages = [
    {
      slug: "about",
      en: { title: en.about.title, intro: en.about.eyebrow, body: aboutBody(en), metaDescription: en.about.metaDescription },
      hi: { title: hi.about.title, intro: hi.about.eyebrow, body: aboutBody(hi), metaDescription: hi.about.metaDescription },
    },
    {
      slug: "vision-mission",
      en: {
        title: "Vision & Mission",
        body: richText({ h: 2, text: "Vision" }, TODO("SGFI vision statement"), { h: 2, text: "Mission" }, TODO("SGFI mission statement")),
      },
      hi: {
        title: "दृष्टि और मिशन",
        body: richText({ h: 2, text: "दृष्टि" }, TODO("SGFI का दृष्टि कथन"), { h: 2, text: "मिशन" }, TODO("SGFI का मिशन कथन")),
      },
    },
    {
      slug: "privacy",
      en: { title: "Privacy Policy", body: richText(TODO("Privacy Policy text, approved by SGFI's legal adviser")) },
      hi: { title: "गोपनीयता नीति", body: richText(TODO("गोपनीयता नीति का पाठ")) },
    },
    {
      slug: "terms",
      en: { title: "Terms of Use", body: richText(TODO("Terms of Use text, approved by SGFI's legal adviser")) },
      hi: { title: "उपयोग की शर्तें", body: richText(TODO("उपयोग की शर्तों का पाठ")) },
    },
  ];
  for (const p of pages) {
    await upsert(payload, "pages", { slug: { equals: p.slug } }, { ...p.en, slug: p.slug, _status: "published" }, () => ({ ...p.hi, _status: "published" }));
  }
  log("pages");

  // ── Homepage ──────────────────────────────────────────────────────────────
  const home = (await payload.findGlobal({ slug: "homepage", depth: 0, context })) as Doc;
  if (!home.headline) {
    const enHome = (await payload.updateGlobal({
      slug: "homepage",
      locale: "en",
      context,
      data: {
        heroImage: hero.id,
        heroEyebrow: en.home.heroEyebrow,
        headline: en.home.heroTitle,
        heroBody: en.home.heroBody,
        // Figures from the old site; SGFI to verify (README "Still to do").
        stats: stats.map((s) => ({ value: s.value, label: en.home.stats[s.key] })),
        featuredChampionships: [spl.id],
        achievements: [{ title: TODO("achievement"), detail: TODO("one line about it") }],
        partners: [],
      },
    })) as Doc;
    await payload.updateGlobal({
      slug: "homepage",
      locale: "hi",
      context,
      data: {
        heroEyebrow: hi.home.heroEyebrow,
        headline: hi.home.heroTitle,
        heroBody: hi.home.heroBody,
        stats: (enHome.stats as Doc[]).map((row, i) => ({ id: row.id, value: row.value, label: hi.home.stats[stats[i].key] })),
        achievements: (enHome.achievements as Doc[]).map((row) => ({ id: row.id, title: TODO("उपलब्धि"), detail: TODO("एक पंक्ति") })),
      },
    });
  }
  log("homepage");
  log("done");
}

// `payload run src/cms/seed.ts` executes this file with Payload initialised.
const { getPayload } = await import("payload");
const config = (await import("../payload.config")).default;
const payload = await getPayload({ config });
await seed(payload);
process.exit(0);
