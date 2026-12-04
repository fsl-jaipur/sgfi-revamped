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
    registration.controller.ts  athlete registration → database (+ private photo) → email
    records.controller.ts     Players list, Rankings and Player Record search for the site
  routes/              URL → controller (auth, admin, public, contact, registrations)
  middleware/          auth + roles + CSRF header, rate limit, uploads, errors
  services/            validation, JSON output (localization), audit log,
                       site revalidation, email, storage (Cloudinary or local disk)
  seed/                seed.ts + data.json (Phase 0 content snapshot)
uploads/               uploaded files in development (media/, files/) — not in git
uploads-private/       registration photos in development — never served, not in git
```

## Environment variables

All are listed with comments in `.env.example`. On a host, set them in the
dashboard (`.env` is only for local development).

| Variable | Needed | Used for |
| --- | --- | --- |
| `DATABASE_URI` | yes | MongoDB connection; one database per environment |
| `JWT_SECRET` | yes | signs staff sessions |
| `FRONTEND_URL` | yes | the site's address, for revalidation calls |
| `REVALIDATE_SECRET` | yes | same value as in the frontend |
| `CLOUDINARY_URL`, or `CLOUDINARY_CLOUD_NAME` + `CLOUDINARY_API_KEY` + `CLOUDINARY_API_SECRET` | staging, production | upload storage; `CLOUDINARY_FOLDER` (default `sgfi`) separates environments |
| `UPLOAD_DIR` | development | upload folder when Cloudinary isn't set |
| `PRIVATE_UPLOAD_DIR` | development | registration photos when Cloudinary isn't set (default `uploads-private`, never served) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `CONTACT_TO` | production | contact-form and new-registration emails; without `SMTP_HOST` they are only logged (registrations are still saved) |
| `TRUST_PROXY` | behind a proxy | real client IP for rate limits |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | first seed | the first admin account |
| `PORT`, `NODE_ENV` | optional | default 4000, development |

Deploying (e.g. Render Web Service): build `npm ci --include=dev && npm run build`,
start `npm start`, then run `npm run seed` once against the new database.

## Uploads

`src/services/storage.ts` stores each upload after it has been checked in memory
(real image dimensions, `%PDF-` header for PDFs):

- **Cloudinary** when configured: images as `image` resources, documents as `raw`,
  under `CLOUDINARY_FOLDER/media` and `/files`. The record keeps the full `https`
  URL and the Cloudinary id, and deleting the record deletes the file. Enable
  *Settings → Security → Allow delivery of PDF and ZIP files* for downloads.
- **Local disk** otherwise: `UPLOAD_DIR/media` and `/files`, served at `/uploads/…`
  (documents as downloads).

Every API response gives an upload's `url`, so the site doesn't need to know
which storage is in use.

**Private files** (registration photos) use the same switch but are never public:
Cloudinary `authenticated` assets under `CLOUDINARY_FOLDER/registrations`, or
`PRIVATE_UPLOAD_DIR` on disk. Admins see them through
`GET /api/admin/registrations/:id/photo`, which streams the file.

## Registrations

The site's Register page sends each athlete registration to
`POST /api/registrations` (multipart: the fields plus an optional JPG/PNG photo
up to 2 MB). The backend:

1. applies a honeypot and a rate limit (5 per IP per hour);
2. checks every field again and answers `400` with a code per field
   (`required`, `invalid`, `phone`, `email`, `date`, `terms`, `photo`), which the
   site shows in English or Hindi;
3. stores the record (sport = a game from the CMS, mobile normalised to 10 digits)
   with status **New** and a reference like `REG-1A42A6`, which the family sees;
4. emails the recipients in Site settings → "Email recipients".

Admins (not editors) find them in the admin panel under **Athletes → Registrations**:
list, search by name, open (with the photo), set the status (New / Contacted /
Registered / Declined), add staff notes, delete (the photo is deleted too).
Staff cannot create registrations, and the public API never returns them.

## Athlete records: players and results

Two collections under **Athletes** in the admin panel:

- **Players** (admins only): SGFI Player ID (`SGFI-RJ-2026-000123`, unique),
  name, school, state, district, sport, the registration reference it came from,
  and **Show on website**, ticked only with the family's consent. Players are a
  private collection: the generic public API never returns them.
- **Results** (editors and admins): championship, game, event, position (gold,
  silver, bronze, participant), athlete or team name, school, state, and
  optionally the Player ID and a unique Certificate ID (`CERT-2026-000123`).
  Results are saved as drafts; **publishing is the approval**. Only published
  results appear on the site, count towards rankings or verify a certificate.

The site reads them through three handlers that choose exactly which fields
leave the server (name, Player ID, school, state, sport; never contact details,
date of birth or registration data):

| Endpoint | Returns |
| --- | --- |
| `GET /api/public/players` | players with **Show on website** ticked |
| `GET /api/public/rankings` | medal tables by state and by school (gold, then silver, then bronze), counted from published results |
| `GET /api/public/verify/:id` | a Player ID → the player and their published results; a Certificate ID → the published result it was issued for. Exact IDs only, `400` for any other format, `404` if unknown, 30 per IP per minute, not cached |

A player not shown on the website can still be found by their exact Player ID
on Player Record, the way a certificate is checked.

Championships also have **Format stages** (label, title, text; up to 8), shown
on the championship's page. The seed gives SPL its three stages.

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

Who calls what from the site is listed in
[the frontend README](../frontend/README.md#backend-calls-by-page).

| Method & path | Who | What |
| --- | --- | --- |
| `GET /api/health` | anyone | database status |
| `GET /api/public/:collection?locale=hi` | anyone | published items, one language, links resolved (`media` lists images with their credits; `results` only published ones); private collections (players, registrations, users) are `404` |
| `GET /api/public/:collection/:slug` | anyone | one item |
| `GET /api/public/:collection/slugs` | anyone | slugs + dates (static generation, sitemap) |
| `GET /api/public/globals/:slug` | anyone | homepage, site settings |
| `GET /api/public/players` · `rankings` · `verify/:id` | anyone | athlete records (see above; verify: 30 per IP per minute) |
| `POST /api/contact` | anyone | contact form (honeypot, 3 per IP per 10 min) |
| `POST /api/registrations` | anyone | athlete registration, multipart (honeypot, 5 per IP per hour) |
| `POST /api/auth/login` · `logout` · `GET me` · `POST password` | staff | session cookie (8 h, httpOnly) |
| `GET /api/admin/meta` | staff | collections and fields the user may edit |
| `GET/POST /api/admin/:collection` | staff | list (search, pages) / create |
| `GET/PATCH/DELETE /api/admin/:collection/:id` | staff | read / update / delete |
| `POST /api/admin/media/upload` · `files/upload` | staff | multipart upload (alt text required for images) |
| `GET/PUT /api/admin/globals/:slug` | staff | homepage (editors), site settings (admins) |
| `GET /api/admin/registrations/:id/photo` | admins | a registration's private photo |

Writes need the header `X-Requested-With: sgfi-admin` (CSRF guard for cookie
sessions) unless a `Bearer` token is used.

## Roles

- **Admin:** everything, including registrations, players, users, site settings and the audit log.
- **Editor:** content, including results. Cannot see registrations, players, users, settings or the audit log.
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

Registrations hold children's personal data: they are admin-only, never in the
public API, and their photos are never public. Players are admin-only too; the
site gets only name, Player ID, school, state and sport, and lists a player only
when **Show on website** is ticked. Delete records SGFI no longer
needs. The Privacy Policy page must describe this before the form goes live.
