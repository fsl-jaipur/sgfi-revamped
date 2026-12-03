# SGFI backend (Express + MongoDB)

The content API and admin API for the SGFI website. The public site
(`../frontend`) reads content from here; SGFI staff edit it through the admin
panel at `/admin` on the site, which calls this API.

- **Stack:** Node 20+, Express 5, Mongoose (MongoDB 7), TypeScript
- **Port:** 4000 (`PORT`)

## Getting started

```bash
cp .env.example .env      # set JWT_SECRET, REVALIDATE_SECRET, SEED_ADMIN_*
npm install
npm run seed              # first run: loads the starter content and the first admin
npm run dev               # http://localhost:4000/api/health
npm run build && npm start
```

## Layout

```
src/
  server.ts            starts the HTTP server
  app.ts               Express app: security headers, JSON, cookies, /uploads, /api
  config/env.ts        every environment variable (see .env.example)
  db/connect.ts        MongoDB connection
  models/              one file per collection (News, Game, Championship, …)
    define.ts          field types → Mongoose schema; registry used by controllers
    globals.ts         single-document settings: Homepage, Site settings
  controllers/         request handlers
    auth.controller.ts        login / logout / me / change password
    collection.controller.ts  admin CRUD for every collection
    upload.controller.ts      image and document uploads
    global.controller.ts      homepage + site settings
    public.controller.ts      read-only content for the site
    meta.controller.ts        field definitions for the admin forms
    contact.controller.ts     contact form → email
  routes/              URL → controller (auth, admin, public, contact)
  middleware/          auth + roles + CSRF header, rate limit, uploads, errors
  services/            validation, JSON output (localization), audit log,
                       site revalidation, email
  seed/                seed.ts + data.json (Phase 0 content snapshot)
uploads/               uploaded files (media/, files/) — not in git
```

## How a model works

Each file in `src/models/` declares its fields once, for example:

```ts
{ name: "title", label: "Title", type: "text", required: true, localized: true }
```

From that list the backend builds the Mongoose schema, validates requests,
produces single-language JSON for the site, and describes the form the admin
panel renders. `localized` text is stored as `{ en, hi }`; English is required
when the field is, Hindi falls back to English on the site.

To add a field: add it to the model file, then add it to
`frontend/src/lib/types.ts` and use it in the page. The admin form updates by itself.

## API

| Method & path | Who | What |
| --- | --- | --- |
| `GET /api/health` | anyone | database status |
| `GET /api/public/:collection?locale=hi` | anyone | published items, one language, links resolved |
| `GET /api/public/:collection/:slug` | anyone | one item |
| `GET /api/public/:collection/slugs` | anyone | slugs + dates (static generation, sitemap) |
| `GET /api/public/globals/:slug` | anyone | homepage, site settings |
| `POST /api/contact` | anyone | contact form (honeypot, 3 per IP per 10 min) |
| `POST /api/auth/login` · `logout` · `GET me` · `POST password` | staff | session cookie (8 h, httpOnly) |
| `GET /api/admin/meta` | staff | collections and fields the user may edit |
| `GET/POST /api/admin/:collection` | staff | list (search, pages) / create |
| `GET/PATCH/DELETE /api/admin/:collection/:id` | staff | read / update / delete |
| `POST /api/admin/media/upload` · `files/upload` | staff | multipart upload (alt text required for images) |
| `GET/PUT /api/admin/globals/:slug` | staff | homepage (editors), site settings (admins) |

Writes need the header `X-Requested-With: sgfi-admin` (CSRF guard for cookie
sessions) unless a `Bearer` token is used.

## Roles

- **Admin:** everything, including users, site settings and the audit log.
- **Editor:** content only. Cannot see users, settings or the audit log.
- Five wrong passwords lock an account for 15 minutes. The last admin cannot be
  demoted or deleted.

Every create, update and delete is written to the audit log
(admin panel → Admin → Audit log).

## Publishing

After every change the backend calls `FRONTEND_URL/api/revalidate` with
`REVALIDATE_SECRET`; the site regenerates its pages, so changes are live in
seconds without a deploy.

## Privacy

Never store Aadhaar numbers. The API has no field for them, and none should be added.
