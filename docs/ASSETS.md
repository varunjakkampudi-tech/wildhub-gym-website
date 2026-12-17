# Asset & Licence Inventory

Every third-party asset the site loads, where it comes from, and under what
terms. Updated for v5.0 (2026-12-17). Rule: no asset may be added without a
row here and a verified source — never guess a stock ID or hotlink URL.

## Stock photography — Pexels (illustrative, labelled on-site)

Licence: [Pexels License](https://www.pexels.com/license/) — free to use,
attribution not required (given in the footer anyway), no resale of
unaltered copies, no implying endorsement by people/brands pictured.
Since v4.0 the files are **self-hosted**: downloaded once, optimised to
responsive WebP variants in `public/images/` (20 files, 731 KB total;
hero 640/800/1200/1600w, others 600/1200w) with descriptive filenames
(`battle-ropes-*`, `cable-training-*`, …). No request leaves the site
for photography, so there is no Pexels/Cloudflare cookie; CSP is
`img-src 'self' data:` and the footer privacy note says so.

| Pexels photo ID | Used in                                 | Notes                                         |
| --------------- | --------------------------------------- | --------------------------------------------- |
| 4164507         | Hero + gallery (battle ropes)           | `battle-ropes-*.webp`; caption corrected v3.2 |
| 29053054        | Training card, About (landscape crop)   | Deduped in v3.1: not in gallery               |
| 5327495         | Training card (cable), gallery          |                                               |
| 5327556         | Training card, gallery                  |                                               |
| 14898419        | Training card, gallery                  | Held weights; caption generic v3.2            |
| 3757943         | Training card (woman training), gallery |                                               |
| 6455901         | Training card, gallery                  |                                               |
| 2475878         | Training card, gallery                  | Dumbbell arm work; generic caption            |
| 6389886         | Training card (dumbbell rack), gallery  | Removed from About in v3.1 (dedupe)           |

Known repetition (honest): with only nine verified IDs, the gallery reuses
training-card photos at larger crops. This is deliberate until the owner
supplies real photography (config slot `OWNER_PHOTOS`); inventing further
stock IDs is forbidden. All stock is labelled "illustrative" in alt text,
captions and the footer, with a real-photos link to Google Maps.

Binary note: image binaries are committed with the repo and deploy via
GitHub Actions like every other file.

## AI-generated imagery — illustrative, disclosed (v5)

Generated for this site (hero desktop/mobile, interior, membership
visuals) and **disclosed as AI-generated on-site** wherever the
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

| Asset                     | Source                                           |
| ------------------------- | ------------------------------------------------ |
| Claw-W logo / favicon     | Original SVG in-repo (`public/favicon.svg`)      |
| OG preview image          | Original 1200×630 PNG (`public/og-image.png`)    |
| Icons (UI, feature strip) | Inline SVG paths drawn in-repo (Lucide-style)    |
| Google "G" logo           | Google brand mark, used only to attribute rating |
| Screenshots               | Own captures in `docs/screenshots/`              |
| Code                      | MIT (`LICENSE`); gym name/facts belong to owners |
