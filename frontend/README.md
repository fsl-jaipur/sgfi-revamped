# SGFI — Student Games Federation of India website

The public website and admin panel for SGFI, the foundation for the
[SGFI World-Class Website Redevelopment Blueprint](#roadmap).

- **Stack:** Next.js 16 (App Router, Node runtime, statically generated pages) · React 19.2 · TypeScript · Tailwind CSS v4
- **Backend:** separate Express + MongoDB API in [`../backend`](../backend/README.md)
- **Languages:** English (`/en/`) and Hindi (`/hi/`)
- **Runtime:** `next start` (Node 20+). Pages are prerendered at build time and
  regenerated when content changes; images are served as AVIF/WebP by `next/image`.

## Getting started

The site needs the backend API running (`../backend`, see its README).

```bash
# 1. backend (terminal 1)
cd ../backend && cp .env.example .env && npm install && npm run seed && npm run dev

# 2. site (terminal 2)
cp .env.example .env.local   # NEXT_PUBLIC_SITE_URL, BACKEND_URL, REVALIDATE_SECRET
npm install
npm run dev        # http://localhost:3000 → /en/ or /hi/;  admin panel at /admin
npm run build && npm start   # the backend must be up: pages are built from its API
```

| Script | Does |
| --- | --- |
| `npm run dev` | development server with hot reload |
| `npm run build` | production build (prerenders every page from the backend) |
| `npm start` | serves the production build |
| `npm run typecheck` | TypeScript, no output |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |

### Environment variables

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public origin, no trailing slash: canonical URLs, hreflang, Open Graph, sitemap |
| `BACKEND_URL` | where the API runs. Server-side only, never sent to browsers. Also read at **build** time for the `/backend` and `/uploads` proxies, so rebuild after changing it |
| `REVALIDATE_SECRET` | must equal the backend's `REVALIDATE_SECRET`; guards `/api/revalidate` |

On Render (or any host) the site is a **Web Service**, not a static site:
build `npm ci && npm run build`, start `npm start`.

## How the two apps fit together

```
browser ──► frontend (Next.js, :3000) ──fetch──► backend (Express, :4000) ──► MongoDB
             /en/… /hi/…      pages (static, regenerated on publish)
             /admin/…         admin panel (client app in the browser)
             /backend/*       proxy → backend  (admin API calls, first-party cookie)
             /uploads/*       proxy → backend  (local uploads in development)
             /api/revalidate  ◄── called by the backend after every content change
                                              uploads in staging/production ──► Cloudinary
```

- **Public pages** read content on the server from `BACKEND_URL/api/public/…`
  (all queries are in `src/lib/cms.ts`). Responses are cached under one tag; the
  backend's call to `/api/revalidate` expires it, so edits are live in seconds
  without a deploy. A request waits up to 30 s and is tried twice (a sleeping
  free-plan backend), then fails with an error naming `BACKEND_URL`.
- **The admin panel** runs in the browser and calls `/backend/api/…` on the
  site's own origin, which Next proxies to the backend. The session cookie is
  therefore first-party; every call sends `X-Requested-With: sgfi-admin` (CSRF guard).
- **Uploads** come back from the API with a full URL: Cloudinary in staging and
  production, `/uploads/…` (proxied) in development. `next/image` optimises both.
- Only UI labels (buttons, headings, nav) live in `src/i18n/en.ts` / `hi.ts`.
  Content (news, pages, homepage, people, units, games…) is in the backend.
  Body text (news, pages, championships, games) is Markdown.

## Backend calls by page

Every page also gets **Site settings** (phone, WhatsApp, email, social links,
used by the header and footer) from `src/app/[locale]/layout.tsx`.
`cms.ts` function → backend endpoint (`GET`, with `?locale=en|hi`):

| Function | Endpoint |
| --- | --- |
| `getSettings` · `getHomepage` | `/api/public/globals/site-settings` · `/globals/homepage` |
| `getPage(slug)` | `/api/public/pages/:slug` |
| `getNews` · `getNewsPost(slug)` | `/api/public/news` · `/news/:slug` |
| `getGames` · `getGame(slug)` | `/api/public/games` · `/games/:slug` |
| `getChampionships` · `getChampionship(slug)` | `/api/public/championships` · `/championships/:slug` |
| `getAlbums` · `getAlbum(slug)` | `/api/public/gallery-albums` · `/gallery-albums/:slug` |
| `getVideos` · `getDownloads` · `getTestimonials` | `/api/public/videos` · `/downloads` · `/testimonials` |
| `getLeaders` · `getCoaches` | `/api/public/leadership` · `/coaches-officials` |
| `getStateAssociations` · `getDistrictAssociations` | `/api/public/state-associations` · `/district-associations` |
| `getCreditedMedia` | `/api/public/media` (images with a credit) |
| `getResults` | `/api/public/results` (published results only) |
| `getRankings` | `/api/public/rankings` (medal tables by state, school and athlete, and the filter values) |
| `getParticipants(slug)` | `/api/public/championships/:slug/participants` (confirmed entries by category; names only with consent) |
| `getPlayers` | `/api/public/players` (only players marked "show on website"; name, ID, school, state, sport) |
| `slugsOf` · `slugsWithDates` | `/api/public/:collection/slugs` (static generation, sitemap) |

| Page | Content from the backend | Status |
| --- | --- | --- |
| Home `/` | homepage, championships, news, games, gallery albums, testimonials; **Latest results** (medals of the newest championship with results) and the state medal tally from `getResults` · `getRankings` | ✅ CMS |
| About · Vision & Mission · Privacy · Terms | `getPage` (`about`, `vision-mission`, `privacy`, `terms`) | ✅ CMS |
| Leadership | `getLeaders` | ✅ CMS |
| State Associations | `getStateAssociations` + settings | ✅ CMS |
| District Associations | `getDistrictAssociations` | ✅ CMS (empty until SGFI adds units) |
| Coaches & Officials | `getCoaches` | ✅ CMS (empty until added) |
| Games · Game detail | `getGames` · `getGame`, `getChampionships` | ✅ CMS |
| Championships · Championship detail (SPL included) | `getChampionships` · `getChampionship` (format stages, schedule, categories, entry deadline), `getParticipants`, `getAlbums`, `getResults` (this championship's results); the entry form posts to the backend (below). Regenerated at least hourly so the form closes after the deadline | ✅ CMS + form |
| News · News post | `getNews` · `getNewsPost` | ✅ CMS |
| Gallery · Album | `getAlbums` · `getAlbum` | ✅ CMS |
| Videos · Downloads · Reviews | `getVideos` · `getDownloads` · `getTestimonials` | ✅ CMS |
| Photo credits | `getCreditedMedia` | ✅ CMS |
| Contact | settings (phone, WhatsApp, email, address, map); the form posts to the backend (below) | ✅ CMS + form |
| Register as Athlete | settings (WhatsApp, email), `getGames` (the Sport list); the form posts to the backend (below) | ✅ CMS + form |
| Results | `getResults`, grouped by championship, with a championship filter | ✅ CMS (empty until results are published) |
| Rankings | `getRankings` for the first view; the sport, age group, gender and level filters fetch `/backend/api/public/rankings?…` in the browser (a filter shows only when it has two or more values) | ✅ CMS (counted from published results) |
| Players | `getPlayers`, searchable in the browser; "View record" opens Player Record | ✅ CMS (empty until players are listed) |
| Player Record `/verify/` | `lookupRecord` server action (below); `/verify/?id=…` searches straight away (the certificate QR code opens this); certificate IDs link to the PDF at `/backend/api/public/certificates/:id` | ✅ backend |
| `sitemap.xml` | `slugsWithDates` for news, games, championships, albums | ✅ CMS |

### Calls that send data

| From | Call | Notes |
| --- | --- | --- |
| Contact form (`src/app/[locale]/contact/actions.ts`, a server action) | `POST BACKEND_URL/api/contact` | validated in the browser, again in the action, again in the backend; honeypot; 3 messages per IP per 10 min |
| Registration form (`src/app/[locale]/register/actions.ts`, a server action) | `POST BACKEND_URL/api/registrations` (multipart, optional photo ≤ 2 MB) | checked in the browser, then by the backend, which saves it for the admin panel and emails SGFI; shows the family a reference (`REG-…`); errors come back as codes shown in English or Hindi; 5 per IP per hour |
| Championship entry form (`src/app/[locale]/championships/[slug]/actions.ts`, a server action) | `POST BACKEND_URL/api/entries` (JSON) | Player ID + date of birth, category, mobile, optional email; the backend checks identity, category gender and age, the deadline and duplicates; shows a reference (`ENT-…`); no fee; 10 per IP per hour |
| Player Record search (`src/app/[locale]/verify/actions.ts`, a server action) | `GET BACKEND_URL/api/public/verify/:id` | exact Player ID (`SGFI-RJ-2026-000123`) or Certificate ID (`CERT-2026-000123`) only, never Aadhaar; not cached; forwards the visitor's IP; 30 searches per IP per minute |
| Backend → site | `POST /api/revalidate` with header `x-revalidate-secret` | expires the content cache; 401 without the secret |

### Admin panel calls

All go through `api()` in `src/app/admin/_lib/api.ts` to `/backend/api/…`. A 401
sends the user to the login page.

| Screen | Calls |
| --- | --- |
| Login `/admin/login/` | `POST /auth/login` |
| Every screen (layout) | `GET /admin/meta`: the signed-in user, and the collections and fields they may edit |
| Sign out | `POST /auth/logout` |
| My account | `POST /auth/password` |
| List `/admin/:collection/` | `GET /admin/:collection?page=&limit=25&q=` |
| Edit `/admin/:collection/:id/` | `GET /admin/:collection/:id`, `PATCH` (save / publish / draft), `DELETE` |
| New `/admin/:collection/new/` | `POST /admin/:collection` |
| Image and document fields | `POST /admin/media/upload` · `/admin/files/upload` (multipart), `GET /admin/media/:id` (preview), `GET /admin/:collection?limit=200` ("Choose existing") |
| Homepage · Site settings | `GET` / `PUT /admin/globals/:slug` |
| Athletes → Players (admins) · Results (editors) | the generic list / edit / new calls above; a result shows on the site once published |
| Athletes → Registrations (admins) | list / open / `PATCH` (status, notes) / `DELETE`; the photo is an `<img>` of `GET /admin/registrations/:id/photo` (no "New" button: records come from the website). Setting **Registered** creates the player and issues the Player ID; the save message shows it |
| Athletes → Entries (admins) | the generic list / edit calls; confirm or decline entries from the website |

## Project layout

```
src/
  app/
    [locale]/          every page, once per language
      page.tsx           home (hero, stats, championships, news, games, testimonials… from the CMS)
      about/ vision-mission/ privacy/ terms/      rich-text pages from the CMS
      leadership/ state-associations/ district-associations/ coaches-officials/
      games/[slug]/ championships/[slug]/   (SPL is a championship like any other; entry form + actions.ts)
      news/[slug]/ gallery/[album]/ videos/ downloads/ reviews/ photo-credits/
      contact/           page + actions.ts (server action → backend)
      register/          form + actions.ts (server action → backend, saved for the admin panel)
      verify/            Player Record search + actions.ts (server action → backend)
      results/ rankings/ players/                 published results, medal tables, listed players
    admin/             admin panel: login, lists and forms built from the backend's models
      _lib/              api() client, field inputs, metadata context
    api/revalidate/    called by the backend after content changes
    globals.css        design tokens (colours, fonts, radii) + shared components
    sitemap.ts robots.ts
  components/          Header ("More" menu), Footer, PageHeader/Breadcrumbs, cards, filters,
                       Lightbox, LiteYouTube, LazyMap, ContactForm, RegisterForm, CmsPage,
                       VerifySearch, ResultsTable, PlayersList, records (MedalBadge, MedalTable),
                       RankingsBoard (filters), EntryForm,
                       SportIcon/GameIcon (built-in game icons)
    record-demo/       animated "Player ID → certificate" demo (Stageshow; see REHEARSAL.md)
  i18n/
    en.ts              all English UI text (source of truth for the shape)
    hi.ts              Hindi — TypeScript fails the build if a string is missing
    config.ts          locales, getDictionary(), href()
  lib/
    cms.ts             read-only content queries to the backend API
    types.ts           shapes of the backend's public API
    contact.ts         contact-form limits and validation (shared by browser and server)
    site.ts            fixed lists (states and UTs, form values), image paths
    records.ts         result rows for tables, Player Record links, the ID format
    meta.ts            canonical / hreflang / Open Graph metadata
  proxy.ts             "/" and un-prefixed paths → /en/ or /hi/; adds the trailing slash
  vendor/stageshow/    animation kit (vendored, do not edit)
public/images/         logo, portraits, gallery and seed photos (see backend/src/seed/photos.json)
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

1. Content belongs in the backend (add a field or model in `backend/src/models`),
   then a query in `src/lib/cms.ts` and its type in `src/lib/types.ts`. Only UI labels
   go in `src/i18n/en.ts`, with the same keys in `hi.ts`.
2. Create `src/app/[locale]/<path>/page.tsx` with `generateMetadata` using `pageMeta()`,
   and pass `<Breadcrumbs>` to `PageHeader`.
3. Add the path to `STATIC` in `src/app/sitemap.ts` and to the nav in `Header.tsx` / `Footer.tsx`.

## What changed in Phase 0

- Removed the duplicate `sgfi/` folder, `index 1.html`, `script 1.js`, `style 1.css`,
  and the 530 KB base64 certificate template.
- Rebuilt all 8 pages on the new stack with clean URLs (`/en/about/` instead of `about.html`);
  the old URLs 301 to the new ones (`next.config.ts`).
- **Player record:** searches by Player ID or Certificate ID only. Aadhaar search
  removed (Blueprint §3, §12).
- **Certificates:** the browser-side generator that let anyone print a certificate for
  any name has been removed. The backend now issues them as PDFs from published results.
- **Registration:** Aadhaar field removed. (Since then the form has been connected:
  registrations are saved for the admin panel; see above.)
- SEO basics: canonical + hreflang, Open Graph, JSON-LD organisation, `sitemap.xml`, `robots.txt`.

## Still to do

- **Not built yet:** automated tests and CI (no workflow in `.github/`), per-page share
  images, a full accessibility audit (Phase 1, parts 4–6, deferred).
- **Phase 2, built:** Player IDs issued on approving a registration, championship
  categories, deadlines, schedules and online entry (no fee), participant lists,
  certificate PDFs with a QR code, rankings by sport, age group, gender and level,
  and the homepage results block. Results are still entered by editors.
- **Phase 2, not built yet:** payments (fees, receipts, gateway), OTP sign-in for
  families, bulk result upload. A player appears on the Players page only when
  "show on website" is ticked (the family's consent).
- **Before registrations go live:** SGFI's Privacy Policy must say how
  registration data and photos are used and kept; set SMTP on the backend so
  SGFI is emailed about each one (they are saved either way).
- **Images:** the homepage hero and the about-section photo are openly licensed
  stand-ins from Wikimedia Commons (credits shown next to each photo and on
  `/photo-credits`). Replace them in the admin's Media library. Championships without
  a cover image show a plain navy panel until one is uploaded.
- **Content from SGFI:** office address, verified homepage statistics, confirmed state
  association list, Executive Committee, SPL venue and fixtures, Hindi review.

## Roadmap

| Phase | Scope |
| --- | --- |
| 0 | Clean-up and foundation |
| 1 | All 16 blueprint pages, CMS, SEO, performance, content migration |
| 2 | Player ID, championships and entries, results, rankings, QR certificates (built); payments (later) |
| 3 | State/district/school/academy/coach/official portals, notifications, analytics, mobile API |
