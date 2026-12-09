# Adept Technologies website (Next.js rebuild)

A React / Next.js (App Router, Tailwind 4, TypeScript) rebuild of https://adept-tech.us: header, footer, the 13 pages and the 3 job-post pages, with the original URL structure (`/index.php/<slug>/`, trailing slashes).

## Run

```bash
npm install
cp .env.example .env.local   # optional: SMTP settings for the forms
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run lint
```

Forms (contact + job application) post to `/api/contact`. With `SMTP_HOST` / `CONTACT_TO` unset the submission is logged to the server console and the UI still reports success. See `.env.example`.

## How it is organised

- `src/app/index.php/<slug>/page.tsx`: one route per page. Most are thin and assemble `src/sections/<slug>/sNN-*.tsx`.
- `src/sections/**`: section markup **generated from the live site** by `scripts/convert.mjs` (computed styles turned into Tailwind classes at 390 / 820 / 1440 px, assets downloaded to `public/assets`, SVGs inlined, keyframes in `src/styles/keyframes.css`). Do not hand-edit these unless you also mark the page `// @manual` (see below); the next regeneration overwrites them.
- `src/components/`: `SiteHeader` (mega menu, mobile drawer), `SiteFooter`, `ScrollToTop`, `ApiForm`, and `behaviors/` (home hero slider, world-map markers, cognitive-AI terminal animation).
- `src/lib/site.ts`: navigation, footer columns, hubs, routes. `src/lib/descriptions.ts`: meta descriptions.
- Hand-written pages (first line `// @manual`, skipped by the page builder): careers, contact-us and the three job posts.

Regenerate from live (about 5-10 minutes; needs Chrome or Edge and network access):

```bash
bash scripts/regen.sh                 # everything
bash scripts/regen.sh home about-us   # only some pages
```

## Verification scripts (`scripts/`)

Run against a local server on port 3100 (`npx next start -p 3100`).

| Script | What it checks |
|---|---|
| `compare.mjs <slug\|all> [width]` | full-page pixel bands and height vs live |
| `heads.mjs`, `side.mjs` | element position diff, side-by-side crops |
| `text-audit.mjs all` | every word on live exists in the rebuild |
| `link-check.mjs` | internal links per page vs live, all return 200 |
| `interactions.mjs` | menu, drawer, hero slider, scroll-to-top, forms (validation, success, failure, résumé upload), 404, sitemap, robots |

Last results: 16 routes; full-page height within 5-21 px of live at 1440 px; pixel bands mostly 0-5 % (a few text-heavy bands 10-19 % from sub-pixel text rendering and animated backgrounds); 17/17 interaction checks; lint clean; Lighthouse on Home and one service page: performance 100, best practices 100, SEO 100, accessibility 94 (remaining: colour contrast and heading order, both inherited from the live design). At 390 and 820 px most pages are within a few percent; the careers page (-127 px at 390) and the about-us page at 820 px (-75 px) are the loosest.

## Deliberate differences from the live site

1. **Footer line**: live says "© 2018 Revolution Theme - All Rights Reserved" (leftover theme text); the rebuild says "© {current year} Adept Technologies - All Rights Reserved".
2. **Job posts**: the author username ("isaac"), the WordPress comment form, previous/next-post navigation and related-post links are omitted. The application form and job content are kept.
3. **"Offerings Offerings"** typo on the Financial Services page is kept as on live.
4. **Dead partner logos** (advancis.net returns 404, vetores.org/ifood fails) are blank on live too; blank placeholders are used here.
5. **LinkedIn** link in the footer is the live `https://www.linkedin.com/login/`, almost certainly meant to be the company page.
6. **`/contact-us/` links** on Contact Center, OKR and About point to a URL that is a 404 on live; they go to `/index.php/contact-us/` here.
7. **Meta descriptions** are an addition (live has none), plus sitemap, robots, canonical metadata, favicons and a 404 page.
8. **Mobile menu icon** is dark (live renders it white on white, so it is invisible).
9. **Not rebuilt**: WooCommerce shop/cart/checkout/my-account, the 2018 demo blog posts, WordPress admin features, and scroll-reveal effects.
