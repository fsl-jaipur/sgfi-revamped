# SGFI — Student Games Federation of India website

The public website for SGFI, rebuilt as the foundation for the
[SGFI World-Class Website Redevelopment Blueprint](#roadmap).

- **Stack:** Next.js 15 (App Router, Node runtime, statically generated pages) · TypeScript · Tailwind CSS v4
- **Backend:** separate Express + MongoDB API in [`../backend`](../backend/README.md)
- **Languages:** English (`/en/`) and Hindi (`/hi/`)
- **Runtime:** `next start` (Node 20+). Pages are prerendered at build time; images are served as AVIF/WebP by `next/image`.

## Getting started

The site needs the backend API running (`../backend`, see its README).

```bash
# 1. backend (terminal 1)
cd ../backend && cp .env.example .env && npm install && npm run seed && npm run dev

# 2. site (terminal 2)
cp .env.example .env.local   # BACKEND_URL, REVALIDATE_SECRET (same as backend)
npm install
npm run dev        # http://localhost:3000 → /en/ or /hi/;  admin panel at /admin
npm run build && npm start   # the backend must be up: pages are built from its API
```

Node 20+ (CI uses 22). MongoDB 7 is only needed by the backend.

## How the two apps fit together

```
browser ──► frontend (Next.js, :3000) ──fetch──► backend (Express, :4000) ──► MongoDB
             /en/… /hi/…  pages (static, regenerated on publish)
             /admin/…     admin panel (client app)
             /backend/*   proxy → backend  (admin API calls, first-party cookie)
             /uploads/*   proxy → backend  (images and documents, optimised by next/image)
             /api/revalidate  ◄── called by the backend after every content change
```

- Pages read content server-side from `BACKEND_URL/api/public/…` (`src/lib/cms.ts`).
  Responses are cached and pages are prerendered; the backend's revalidate call
  clears the cache, so edits are live in seconds without a deploy.
- Only UI labels (buttons, headings, nav) live in `src/i18n/en.ts` / `hi.ts`.
  All content (news, pages, homepage, people, units, games…) is in the backend.
- Body text (news, pages, championships) is Markdown.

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
    admin/             admin panel: login, lists and forms built from the backend's models
    api/revalidate/    called by the backend after content changes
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
  lib/
    cms.ts             read-only content queries to the backend API
    types.ts           shapes of the backend's public API
    site.ts            contact details, media URLs, sample tables
    meta.ts            canonical / hreflang / Open Graph metadata
  middleware.ts        "/" and un-prefixed paths → /en/ or /hi/ by Accept-Language
  vendor/stageshow/    animation kit (vendored, do not edit)
public/images/         seed photos (stand-ins, see backend/src/seed/photos.json), logo, portraits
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

1. Content belongs in the backend (add a field or model in `backend/src/models`). Only UI labels (buttons, headings, nav) go in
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

- **Images:** nothing loads from `studentgames.ind.in` any more.
  - The homepage hero, the about-section photo and the gallery use openly licensed
    stand-in photos from Wikimedia Commons (credits in `backend/src/seed/photos.json`,
    shown next to each photo and on `/photo-credits`). Replace them with SGFI's own
    photos in the admin's Media library; keep a credit on any photo SGFI didn't take.
  - Game icons are built in (`src/components/SportIcon.tsx`, chosen per game in the admin).
  - The logo and the three leadership portraits are still labelled placeholders; copy the
    originals in with `node scripts/fetch-legacy-images.mjs --from <backup of assets/images>`
    (delete a placeholder first to replace it). Portraits must be the real people.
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
