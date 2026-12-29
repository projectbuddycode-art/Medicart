# Medicart — The art of better care

A cinematic, enquiry-first pharmacy storefront for an Indian retail medical store. The home page is a walk through the dispensary; the rest of the site is a working catalogue, prescription-review queue and staff admin.

Online dispensing is **disabled**. Prescription uploads enter a pharmacist-review queue. Schedule H, H1 and X products cannot enter unrestricted checkout.

## Stack

- Next.js 16 (App Router, Cache Components)
- TypeScript, Tailwind CSS 4
- Prisma + SQLite (swap `DATABASE_URL` for PostgreSQL when the client environment is ready)
- Encrypted cookie sessions (`iron-session`)
- GSAP ScrollTrigger for scroll-driven scenes (native scroll stays in charge)
- Three.js, loaded only when a depth photograph is approaching, for depth-displaced stills (skipped on reduced motion, Save-Data and low-memory devices)
- Local private storage for prescription files (`uploads/prescriptions`)

## Setup

```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run media:build
npm run dev
```

`media:build` needs `ffmpeg` on PATH. It can be skipped if `public/media/` is already populated.

Open [http://localhost:3000](http://localhost:3000).

## Deploy

`.env` is not committed. A clean host can still build the demonstration storefront: if `DATABASE_URL` is unset, the build creates and seeds SQLite at `prisma/dev.db`.

Set these environment variables on the host before any shared or live use:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | `file:./dev.db` for the demonstration SQLite file, or a PostgreSQL URL for a persistent deployment |
| `SESSION_PASSWORD` | Unique secret of 32+ characters |
| `NEXT_PUBLIC_SITE_URL` | Public site origin, for example `https://your-domain` |

SQLite on a serverless host is demonstration-only. Enquiry, prescription and admin writes need a persistent database.

## Demonstration staff logins

Change these before any production use.

| Role | Email | Password |
| --- | --- | --- |
| Owner / Admin | admin@medicart.demo | Medicart#Admin2026! |
| Registered Pharmacist | pharmacist@medicart.demo | Medicart#Pharma2026! |
| Staff | staff@medicart.demo | Medicart#Staff2026! |

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run db:push
npm run db:seed
npm run media:build          # film encodes + stills + depth crops
npm run media:build -- --stills   # stills only
```

## Cinematic media

Source footage and extracted frames live in `assets-source/`. Everything the site serves is produced into `public/media/` and declared in `src/lib/media.ts`.

- Wide film: keyframe every 8 frames, no B-frames, no audio — so scroll-scrubbing can seek.
- Portrait film: a tracked 4:5 crop that starts after the burnt-in title card.
- Stills and depth maps: posters, editorial photographs, and WebGL fallbacks. The 30 extracted frames are **not** used as a low-frame-rate substitute for the film.

The source film has a Gemini / Veo sparkle watermark in the lower right. It has not been removed. Confirm licensing before any commercial launch.

## What is intentionally not live

- Real drug licences, pharmacist registrations and GSTIN
- Live inventory, batch and MRP
- Payment / checkout of medicines
- Partner lab or teleconsult integrations
- Encrypted object storage (local `uploads/prescriptions` is the integration point)
- Restricted-medicine checkout (code-level block; do not enable without legal and operational approval)

See `docs/CLIENT-CONFIGURATION.md` and `docs/ASSET-MANIFEST.md`.
