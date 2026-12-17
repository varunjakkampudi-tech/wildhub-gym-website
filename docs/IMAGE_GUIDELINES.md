# WILDHUB Gym — Image Guidelines (v6)

How imagery is sourced, labelled, sized and shipped. Enforced where
possible by `scripts/validate.mjs`; the rest is review discipline.
Inventory of every asset: [ASSETS.md](ASSETS.md).

## Authenticity rules (non-negotiable)

1. **No image may imply it shows the real WILDHUB gym, its members,
   trainers, equipment or results unless it actually does.** Until the
   owner supplies real photography, all imagery is illustrative and says
   so — in alt text, captions and the footer disclosure.
2. **AI-generated images are disclosed as AI-generated** wherever the
   illustrative-imagery disclosure appears (v5). The validator fails the
   build if the disclosure text disappears.
3. No before/after or transformation imagery without named, consented
   real members (validator blocks the phrasing; owner-blocked).
4. No invented people presented as trainers/staff; no stock/AI person may
   be captioned with a name, qualification or testimonial.
5. Captions must match what the image actually shows (WH-11: a
   battle-ropes photo was once captioned "deadlift" — the validator now
   blocks that word until a real deadlift photo exists).
6. Real gym photos are linked via Google Maps ("See Real Gym Photos on
   Google Maps") so visitors can always check the actual space.

## Sources, in priority order

1. **Owner-supplied real photography** (optional since the 2026-12-17
   owner decisions; config slot `OWNER_PHOTOS`, see
   [OWNER_REQUIREMENTS.md](OWNER_REQUIREMENTS.md)).
2. **AI-generated illustrative imagery** (current set: hero, interior,
   membership, training, trainer, gallery) — generated for this site,
   disclosed, masters kept source-only.
3. Stock photography was removed in v5.1 and must not return without a
   recorded source in ASSETS.md; never guess a stock ID or hotlink.

## Variants & budgets (validator-enforced)

Ship responsive WebP variants, never masters. Masters (~1MB each) live
outside `public/` so Vite cannot copy them into `dist/`; the validator
fails if any `*-master*` file reaches `dist/`.

| Variant                               | Budget  | Notes                                                       |
| ------------------------------------- | ------- | ----------------------------------------------------------- |
| `ai-hero-mobile-480*`                 | < 150KB | Mobile hero (LCP element on phones)                         |
| `ai-hero-desktop-1600*`               | < 250KB | Desktop hero                                                |
| `*-600*` thumbnails                   | < 60KB  | Gallery/training card thumbs                                |
| Other `*-1200*` / `*-800*` / `*-640*` | —       | Keep total `public/images/` lean; see PERFORMANCE_BUDGET.md |

- Descriptive filenames (`ai-hero-mobile-480.webp`, `battle-ropes-1200.webp`),
  never camera/export names.
- Every `<img>` carries `width`/`height` (reserved space, no CLS),
  meaningful alt text including "(illustrative)" where applicable,
  `loading="lazy"` below the fold, and the hero uses
  `fetchpriority="high"` + a matching preload.
- `srcset` candidates must exist in `dist/` — the validator checks every
  candidate (a missing gallery variant shipped once; never again).

## Adding an image — checklist

1. Source verified (owner / generated) and row added to
   ASSETS.md with licence/disclosure notes.
2. Master saved source-only (outside `public/`); variants exported to
   `public/images/` within budget.
3. Alt text + caption written from what the image actually shows,
   labelled illustrative / AI-generated as applicable.
4. `npm run build && npm run validate` green.
