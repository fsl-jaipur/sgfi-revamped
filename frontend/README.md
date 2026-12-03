# SGFI — Student Games Federation of India website

The public website for SGFI, rebuilt as the foundation for the
[SGFI World-Class Website Redevelopment Blueprint](#roadmap).

- **Stack:** Next.js 15 (App Router, Node runtime, statically generated pages) · TypeScript · Tailwind CSS v4
- **Languages:** English (`/en/`) and Hindi (`/hi/`)
- **Runtime:** `next start` (Node 20+). Pages are prerendered at build time; images are served as AVIF/WebP by `next/image`.

## Getting started

```bash
npm install
cp .env.example .env.local   # then set DATABASE_URI, PAYLOAD_SECRET, SEED_ADMIN_*
npm run seed       # first run only: loads the current content into the CMS
npm run dev        # http://localhost:3000 → /en/ or /hi/;  CMS at /admin
npm run build && npm start
npm run lint
```

Node 20+ (CI uses 22) and MongoDB 7 (local service, or a hosted cluster).

## CMS (Payload 3)

The CMS runs inside this Next.js app: the admin is at `/admin`, the REST API at `/api`.
Content is stored in MongoDB; uploads go to `media/` and `files/` locally and to object
storage in staging and production.

- **Collections:** News, Pages (About, Vision & Mission, Privacy, Terms), Gallery albums,
  Videos, Downloads, Testimonials, Championships, Games, Leadership, State and District
  associations, Coaches & officials, Media, Documents. Globals: Homepage, Site settings.
- **Languages:** every text field has an English and a Hindi version (switch locale at the
  top of the edit screen). Empty Hindi falls back to English.
- **Roles:** *Admin* can do everything. *Editor* manages content only: no users, site
  settings or audit log. The first account created on an empty database is an Admin.
- **Audit log:** every create, update and delete is recorded (Admin → Audit log).
- **Publishing:** saving or publishing regenerates the affected pages within seconds; no
  deploy is needed. News and Pages support drafts.
- `npm run generate:types` after changing a collection; `npm run generate:importmap` after
  adding custom admin components.

## Project layout

```
src/
  app/
    [locale]/          every page, once per language
      page.tsx           home (hero, stats, championships, news, games, testimonials… from the CMS)
      about/ vision-mission/ privacy/ terms/      rich-text pages from the CMS
      leadership/ state-associations/ district-associations/ coaches-officials/
      games/[slug]/ championships/[slug]/ (+ championships/spl/, a custom page)
      news/[slug]/ gallery/[album]/ videos/ downloads/ contact/
      results/ rankings/ players/                 "coming soon" (Phase 2), no data
      reviews/ register/ verify/
    (payload)/         CMS admin (/admin) and REST API (/api) — Payload's standard files
    globals.css        design tokens (colours, fonts, radii) + shared components
    sitemap.ts robots.ts
  components/          Header ("More" menu), Footer, PageHeader/Breadcrumbs, cards, filters,
                       Lightbox, LiteYouTube, LazyMap, ContactForm, CmsPage, ComingSoon
    record-demo/       animated "Player ID → certificate" demo (Stageshow; see REHEARSAL.md)
    soon-demo/         skeleton illustrations for the coming-soon pages (Stageshow)
  i18n/
    en.ts              all English copy (source of truth for the shape)
    hi.ts              Hindi — TypeScript fails the build if a string is missing
    config.ts          locales, getDictionary(), href()
  cms/                 Payload collections, globals, access rules, hooks, seed.ts
  payload.config.ts    CMS configuration
  lib/
    cms.ts             read-only CMS queries used by the pages
    site.ts            contact details, media URLs, sample tables
    meta.ts            canonical / hreflang / Open Graph metadata
  middleware.ts        "/" and un-prefixed paths → /en/ or /hi/ by Accept-Language
  vendor/stageshow/    animation kit (vendored, do not edit)
public/images/         self-hosted photos and icons (see scripts/fetch-legacy-images.mjs)
```

## Design system

Defined once in `src/app/globals.css` (`@theme`), per Blueprint §9:

| Token | Use |
| --- | --- |
| `navy-950 … navy-700` | header, footer, page headers, ink |
| `royal-700 … royal-50` | primary actions, links, focus |
| `gold-600 … gold-100` | restrained accents: eyebrows, the main CTA, medals |
| `paper`, `line`, `muted` | backgrounds, borders, secondary text |

Fonts are self-hosted via Fontsource: Barlow Condensed (display), Source Sans 3
(body) and Mukta (Hindi/Devanagari).

## Adding a page

1. Content belongs in the CMS. Only UI labels (buttons, headings, nav) go in
   `src/i18n/en.ts`, with the same keys in `hi.ts`.
2. Create `src/app/[locale]/<path>/page.tsx` with `generateMetadata` using `pageMeta()`,
   and pass `<Breadcrumbs>` to `PageHeader`.
3. Add the path to `STATIC` in `src/app/sitemap.ts` and to the nav in `Header.tsx` / `Footer.tsx`.

## What changed in Phase 0

- Removed the duplicate `sgfi/` folder, `index 1.html`, `script 1.js`, `style 1.css`,
  and the 530 KB base64 certificate template.
- Rebuilt all 8 pages on the new stack with clean URLs (`/en/about/` instead of `about.html`).
- **Player record:** searches by Player ID or Certificate ID only. Aadhaar search
  removed (Blueprint §3, §12).
- **Certificates:** the browser-side generator that let anyone print a certificate for
  any name has been removed. Certificates will be issued by the server in Phase 2.
- **Registration:** Aadhaar field removed; the form validates but says clearly that
  nothing is sent yet.
- SEO basics: canonical + hreflang, Open Graph, JSON-LD organisation, `sitemap.xml`, `robots.txt`.
- CI: type-check, lint and build on every push and pull request.

## Still to do before Phase 1 sign-off

- **Images:** nothing loads from `studentgames.ind.in` any more. `public/images/` holds
  labelled placeholders until the originals are copied in with
  `node scripts/fetch-legacy-images.mjs --from <backup of assets/images>` (delete a
  placeholder first to replace it).
- **Content from SGFI:** verified homepage statistics, confirmed state association list
  (currently the old site's demo data), Executive Committee, Hindi review.
- **Old URLs:** done. `/about.html` etc. 301 to the new routes (`next.config.ts`).
- **Hosting:** pick the staging/production host and connect deployments.

## Roadmap

| Phase | Scope |
| --- | --- |
| 0 | Clean-up and foundation (this branch) |
| 1 | All 16 blueprint pages, CMS, SEO, performance, content migration |
| 2 | Player ID, registration + payments, championships, results, rankings, QR certificates |
| 3 | State/district/school/academy/coach/official portals, notifications, analytics, mobile API |
