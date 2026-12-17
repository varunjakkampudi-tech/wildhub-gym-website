# Asset & Licence Inventory

Every third-party asset the site loads, where it comes from, and under what
terms. Updated for v6.0.0 (2026-12-17). Rule: no asset may be added without a
row here and a verified source — never guess a stock ID or hotlink URL.

## Stock photography — removed in v5.1

Pexels stock (v1–v5.0, self-hosted since v4) was fully replaced by
the AI-generated set in v5.1 (reviewer WH-13/14): all training
cards, the trainer section and gallery tiles now use AI variants,
the stock WebP files were deleted from `public/images/`, and the
validator fails the build if a stock filename reappears. No
third-party photography is loaded; CSP remains `img-src 'self' data:`.

## AI-generated imagery — illustrative, disclosed (v5)

Generated for this site (hero desktop/mobile, interior, membership,
and since v5.1 the full training set — strength, functional,
muscle, conditioning, beginner, trainer — reused in the gallery)
and **disclosed as AI-generated on-site** wherever the
illustrative-imagery disclosure appears; alt text/captions label them
illustrative. They do not show the real WILDHUB gym, its members or
trainers, and must never be captioned as if they do
(docs/IMAGE_GUIDELINES.md). The validator fails the build if the
disclosure text disappears.

Shipped variants live in `public/images/` under hard budgets
(validator-enforced): `ai-hero-mobile-480*` < 150KB,
`ai-hero-desktop-1600*` < 250KB, `*-600*` thumbnails < 60KB.

**Masters are source-only.** The full-resolution `*-master.webp`
originals (~0.6–1.8MB each) are retained outside `public/` so Vite
cannot copy them into `dist/`; the validator scans all of `dist/` and
fails if any `*-master*` file deploys. Regenerate variants from the
masters — never upscale a shipped variant, and never move a master
into `public/` "temporarily".

Removed: the v2 hero video (`videos.pexels.com` 10483846) was removed in
v3; the CSP no longer allows `media-src` for it.

## Fonts — self-hosted (v3.3)

Anton + Manrope latin/latin-ext woff2 subsets in `src/assets/fonts/`
(SIL Open Font License 1.1; `LICENSE-Anton.txt` / `LICENSE-Manrope.txt`
alongside), declared in `src/styles/fonts.css` with metric-matched
local fallbacks. Previously loaded from Google Fonts; the late
font swap wrapped the hero headline 3→2 lines and shifted the hero
(LHCI mobile CLS 0.2607), so they are now same-origin. No font
requests leave the site; footer privacy note updated accordingly.

## Map — Google Maps (click-to-load)

No iframe loads on page view (v3.1 facade). Tapping "Load Google Map"
embeds `google.com/maps?q=16.542769,81.494507&output=embed`; Google may
then set cookies under its privacy policy. Directions/address work without
it. Gym facts (address, hours, phone, 5.0/43 rating, plus code GFVV+4R)
come from the gym's public Google listing.

## First-party assets

| Asset                     | Source                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Claw-W logo / favicon     | Original SVG in-repo (`public/favicon.svg`)                                                                                    |
| OG preview image          | Original 1200×630 PNG (`public/og-image.png`)                                                                                  |
| Icons (UI, feature strip) | Inline SVG paths drawn in-repo (Lucide-style)                                                                                  |
| Google "G" logo           | Google brand mark, used only to attribute rating                                                                               |
| Screenshots               | Own captures in `docs/screenshots/`                                                                                            |
| SEO/repo text assets      | `public/sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `humans.txt` (v6; price ₹2,000/month negotiable, no personal name) |
| Code                      | MIT (`LICENSE`); gym name/facts belong to owners                                                                               |

v6 notes: membership ₹2,000/month negotiable, standard amenities,
certified trainer guidance and trial-enquiry wording are owner-approved
text facts (docs/OWNER_REQUIREMENTS.md), not assets. No social-media
assets or handles are used — YouTube/Instagram are client-handled and
no guessed handle may be linked. Real photography remains optional;
until supplied, the disclosed AI-generated set above is the imagery of
record. No Search Console verification file/token is committed yet —
when Google issues one via the owner Gmail, the HTML verification file
lands in `public/` root unedited (see RUNBOOK.md) and gets a row here.
