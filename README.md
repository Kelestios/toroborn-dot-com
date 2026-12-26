# toroborn-dot-com

Public record and resource hub regarding unauthorized commercial data operations and proxy payment irregularities.

**Toroborn — a civilian's public record.** A multi-page static site with a moderated testimonials backend, hosted on Cloudflare Pages with Functions + D1, source of truth on GitHub.

## Structure

```
public/                  # static site (Pages output directory)
  index.html             # home: hero, law anchors, exhibits, previews
  declaration.html       # Exhibit A — the signed declaration (+ print / .md download)
  legal.html             # Exhibit B — statutes, doctrine, reference table
  action-plans.html      # Exhibit C — 6 plans with local-progress checklists
  testimonials.html      # Exhibit D — moderated accounts + secure submission form
  journal.html           # content hub with search / filter / sort
  journal/*.html         # 4 seeded entries
  rights-check.html      # private 6-question wizard (runs in-browser only)
  disclaimer.html        # full 20-part governing statement
  admin.html             # record-keeper moderation console (key-gated)
  404.html, declaration.md, robots.txt, sitemap.xml, _headers
  assets/                # css / js / svg
functions/api/           # Pages Functions
  testimonials.js        # GET approved (public) · POST pending submission
  testimonials/[id].js   # PATCH approve/reject · DELETE (admin key required)
schema.sql               # D1 schema
wrangler.toml            # Pages config + D1 binding (DB → toroborn-db)
```

## Develop

```bash
npm install
npm run db:init:local    # apply schema to the local D1 simulator
npm run dev              # wrangler pages dev (reads wrangler.toml + .dev.vars)
```

`.dev.vars` (git-ignored) holds `ADMIN_KEY` for local development.

## Deploy

```bash
npm run db:init          # apply schema to the remote D1 (once)
npm run deploy           # wrangler pages deploy (uploads public/ + functions/)
```

Production secret (set once, never committed):

```bash
npx wrangler pages secret put ADMIN_KEY --project-name toroborn-dot-com
```

## Moderation flow

1. Visitor submits at `/testimonials` → row stored as `pending` (honeypot + consent + length checks).
2. Record keeper opens `/admin`, enters the `ADMIN_KEY` secret → approves / rejects / deletes.
3. Only `approved` rows are returned by the public API and rendered on the site.
4. Private contact fields are stored for verification and **never** returned publicly.

## Notes

- No build step: plain HTML/CSS/JS; Pages serves clean URLs (`/declaration` → `declaration.html`).
- The rights-check wizard transmits nothing; checklist progress lives in `localStorage`.
- Content posture: statements of position for independent verification — see `public/disclaimer.html`.
- Site content © Carlos Gio C. Celeste. Code may be reused with attribution.