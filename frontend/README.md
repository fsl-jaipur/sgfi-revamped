# SGFI — Student Games Federation of India website

The public website for SGFI, rebuilt as the foundation for the
[SGFI World-Class Website Redevelopment Blueprint](#roadmap).

- **Stack:** Next.js 15 (App Router, static export) · TypeScript · Tailwind CSS v4
- **Languages:** English (`/en/`) and Hindi (`/hi/`)
- **Output:** plain static files in `out/` — host on any static host or CDN

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /en/
npm run build      # static site in out/
npm run lint
```

Node 20+ (CI uses 22).

## Project layout

```
src/
  app/
    (root)/            "/" — sends visitors to /en/ or /hi/
    [locale]/          every page, once per language
      page.tsx           home
      about/ leadership/ state-associations/ championships/spl/
      reviews/ register/ verify/
    globals.css        design tokens (colours, fonts, radii) + shared components
    sitemap.ts robots.ts
  components/          Header, Footer, Gallery, RegisterForm, VerifySearch, ui
    record-demo/       animated "Player ID → certificate" demo (see REHEARSAL.md)
  i18n/
    en.ts              all English copy (source of truth for the shape)
    hi.ts              Hindi — TypeScript fails the build if a string is missing
    config.ts          locales, getDictionary(), href()
  lib/
    site.ts            contact details, media URLs, sample tables
    meta.ts            canonical / hreflang / Open Graph metadata
  vendor/stageshow/    animation kit (vendored, do not edit)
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

1. Add its copy to `src/i18n/en.ts`, then the same keys to `hi.ts`.
2. Create `src/app/[locale]/<path>/page.tsx` with `generateMetadata` using `pageMeta()`.
3. Add the path to `src/app/sitemap.ts` and the nav in `Header.tsx` / `Footer.tsx`.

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

- **Images** are still loaded from `studentgames.ind.in/assets/images`. Download them into
  `public/`, convert to WebP/AVIF and update `src/lib/site.ts`.
- **Content from SGFI:** verified homepage statistics, confirmed state association list
  (currently the old site's demo data), Executive Committee, Hindi review.
- **Old URLs:** add redirects from `/about.html` etc. on the host once it is chosen.
- **Hosting:** pick the staging/production host and connect deployments.

## Roadmap

| Phase | Scope |
| --- | --- |
| 0 | Clean-up and foundation (this branch) |
| 1 | All 16 blueprint pages, CMS, SEO, performance, content migration |
| 2 | Player ID, registration + payments, championships, results, rankings, QR certificates |
| 3 | State/district/school/academy/coach/official portals, notifications, analytics, mobile API |
