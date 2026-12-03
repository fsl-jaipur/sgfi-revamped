# Phase 1: public website + content management

This PR rebuilds the SGFI public website so that SGFI staff can edit every page themselves, in English and Hindi, without a developer or a redeploy.

## What's in it

**Two apps, deployed separately**

| Folder | What it is |
|---|---|
| `backend/` | Express 5 + MongoDB (Mongoose) API: models, controllers, routes, auth, uploads, audit log, contact email, seed script |
| `frontend/` | Next.js 15 site: every public page, plus the admin panel at `/admin` (a UI over the backend API) |

**Admin panel (`/admin`)**
- **Two roles.** Admins can do everything. Editors can change content, but can't see users, site settings or the audit log; the server also refuses those requests, so hiding the menu isn't the only guard.
- **What SGFI can edit:**
  - news, pages, gallery albums, videos and downloads
  - testimonials, leadership, coaches and officials
  - state and district associations, games and championships
  - the homepage and site settings
- **Drafts and audit log.** News and pages can be saved as drafts. Every create, edit and delete is recorded with who made it.
- **Changes go live on their own.** Publishing refreshes the affected pages within seconds, through a webhook to `/api/revalidate` that's protected by `REVALIDATE_SECRET`.
- **Upload checks.** Images need alt text, PDFs are checked to be real PDFs, and there are size limits.
- **Login protection.** Sign-in is rate-limited, accounts lock after 5 failed tries, the session lives in an httpOnly cookie, and requests are protected against CSRF.

**Public site**
- **Pages, in English and Hindi.** Every page exists in both languages: Home, About, Vision & Mission, Leadership, State and District Associations, Coaches & Officials, Games (with a page per game), Championships (with a page per championship), SPL, News, Gallery (with a lightbox), Videos, Downloads, Contact (form and map), Testimonials, Register, Privacy, Terms and Photo credits.
- **Waiting for Phase 2.** Results, Rankings and Players show an honest "coming soon" page.
- **Old links.** Old `.html` addresses redirect permanently (301) to the new pages.
- **Images.** Images are served as AVIF/WebP at the right size for each screen, and videos load only when someone presses play.
- **Search data.** Every page has a title and description, English/Hindi alternate links, a sitemap and robots.txt. Pages also carry structured data for search engines (news, events, breadcrumbs, organisation).

## Decisions that differ from the written spec

- **MongoDB instead of Postgres.** The project owner chose it. The content is document-shaped (pages, albums with photos, each text in two languages), which fits MongoDB well.
- **A custom Express API instead of an off-the-shelf CMS.** Payload CMS was built first, then removed at the owner's request so that the backend (models, controllers, routes, database) sits in its own `backend/` folder. The admin forms are generated from the backend's model definitions, so adding a field to a model makes it appear in the admin.
- **Rich text is Markdown,** with a preview button, rather than a visual editor. Old versions of pages aren't kept; drafts are.
- **Images.** The logo, the leadership portraits and the gallery photos are SGFI's own, restored from the old site's backup. The homepage hero and the about-section photo were not in the backup, so they are openly licensed photos of school sport in India from Wikimedia Commons. Each is credited beside the photo and on `/photo-credits`, and SGFI can replace them from the Media library.
- **Uploads on Cloudinary.** In staging and production every uploaded image and PDF is stored on Cloudinary (`CLOUDINARY_URL`), so files survive redeploys and are served from a CDN. Local development keeps files on disk.
- **Built-in game icons.** These are Material Symbols (Apache 2.0) plus hand-drawn carrom and gilli-danda icons, chosen per game in the admin.
- **SPL page.** The sample points table and fixtures from the old site were removed; per the "no invented data" rule, a notice now says SGFI will publish them.

## Lighthouse (mobile, simulated slow 4G)

Production build, run locally. The four scores are Performance, Accessibility, Best practices and SEO.

| Page | Perf | A11y | Best pr. | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| `/en/` | 90 | 93 | 100 | 100 | 3.2 s | 0.085 |
| `/hi/` | 79 | 93 | 100 | 100 | 4.4 s | 0.057 |
| `/en/news/` | 97 | 95 | 100 | 100 | 2.5 s | 0 |
| `/en/gallery/school-sport-across-india/` | 95 | 100 | 100 | 100 | 2.8 s | 0.003 |
| `/en/games/` | 96 | 100 | 100 | 100 | 2.4 s | 0 |
| `/en/championships/spl/` | 96 | 96 | 100 | 100 | 2.3 s | 0.006 |
| `/en/contact/` | 98 | 97 | 100 | 100 | 2.3 s | 0.021 |
| `/hi/about/` | 87 | 100 | 100 | 100 | 3.2 s | 0.006 |
| `/en/photo-credits/` | 96 | 100 | 100 | 100 | 2.6 s | 0.006 |

**Hindi pages score lower because of font size.** Each Mukta Devanagari weight is about 100 KB, and the site already loads only two of them. If Hindi pages must reach 90+, the options are:
- use the phone's built-in Devanagari font instead of Mukta, which changes the design font, or
- show Hindi headings in the 400 weight only.

**Speed fixes in this PR:**
- the CSS is inlined, which removed five render-blocking requests
- English pages no longer download the Hindi font, which they had been doing just for the "हिन्दी" language switch
- Mukta is trimmed to two weights

## Screenshots

Desktop (1280 px) and mobile (390 px), English and Hindi, are in [`docs/phase-1/screenshots/`](screenshots/). Each file is named `<desktop|mobile>-<en|hi>-<page>.jpg`; the pages are home, games, championships, gallery, about and contact.

## Content SGFI still needs to provide

Each of these shows on the site as "[SGFI to provide: …]", or is noted below.

- **Office details:** postal address of the SGFI office (English and Hindi)
- **About SGFI:** vision and mission statements
- **Legal pages:** Privacy Policy and Terms of Use, approved by SGFI's legal adviser
- **Leadership:**
  - Executive Committee members (name, role, one line each)
- **Games:** a short description of each of the 18 games
- **Championships:** the SPL venue, the season fixtures and the points table
- **News:** the first real news post, to replace the placeholder post
- **Homepage:**
  - verified statistics (4000+, 230+, 250+, 3250+ carried over from the Phase 0 site)
  - achievements
- **Associations:** confirmation of the state association list, which is the Phase 0 demo data
- **Testimonials:** confirmation that the six testimonials carried over from the Phase 0 site are real and may be used
- **Photos:** SGFI's own photos for the homepage hero and about section, to replace the Wikimedia stand-ins, and the event name and year for the gallery album
- **Hindi:** a review of all Hindi text by a fluent reader

## Not in this PR (agreed to do later)

- **SEO polish:** per-page share images and a final check of the search-engine data
- **Accessibility audit:** a full WCAG 2.1 AA pass, and arrow-key navigation in the "More" menu
- **Automated testing:** Playwright tests and Lighthouse checks in CI
- **Environments:** staging and production hosting, backups and `DEPLOY.md`

## Note on history

This branch started from `claudeNew`, so it also carries older commits that aren't on `main`: an earlier admin panel, a certificate generator and an Aadhaar validation change. That code has since been replaced. The current tree has **no Aadhaar field anywhere**; registration and player search are ID-only.

## How to run

```bash
cd backend && cp .env.example .env && npm install && npm run seed && npm run dev   # API on :4000
cd frontend && cp .env.example .env.local && npm install && npm run build && npm start   # site on :3000
```
Admin panel: http://localhost:3000/admin (the first Admin login is set by `SEED_ADMIN_*` in `backend/.env`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
