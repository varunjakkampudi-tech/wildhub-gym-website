# Content Guide — Verified Facts Only

This site's credibility rule: **if it isn't verified, it isn't stated.**
Unverified topics are presented as "Ask on WhatsApp" enquiries, never as
invented facts. Owner decisions of 2026-12-17 (docs/OWNER_REQUIREMENTS.md)
approved exactly: membership **₹2,000/month, negotiable**, standard
amenities, certified trainer guidance, and trial enquiry with **no
free-trial promise**.

## Verified facts (source: gym's public Google listing)

| Fact                      | Value                                                                                                                                                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Name                      | WILDHUB Gym                                                                                                                                                                                                                                                                          |
| Category                  | Fitness center                                                                                                                                                                                                                                                                       |
| Address                   | 3rd Floor, Chanti Raju Plaza, Near SRKR Engineering College, Chinnamiram, Chinamiram Rural, Andhra Pradesh 534204                                                                                                                                                                    |
| Phone / WhatsApp          | +91 98488 84752 (`wa.me/919848884752`)                                                                                                                                                                                                                                               |
| Hours                     | Mon–Sat 5:00 AM–9:00 PM · **Sunday 6:00–10:00 AM** (AM close — structured listing data)                                                                                                                                                                                              |
| Rating                    | 5.0 from 43 reviews (all five-star)                                                                                                                                                                                                                                                  |
| Review themes             | Trainers (8), atmosphere (6), equipment (4), beginner-friendly (2), clean/hygienic, budget-friendly                                                                                                                                                                                  |
| Plus code                 | GFVV+4R Chinamiram Rural, Andhra Pradesh                                                                                                                                                                                                                                             |
| Coordinates               | 16.542769, 81.494507                                                                                                                                                                                                                                                                 |
| Maps link                 | https://maps.app.goo.gl/PtAR417tgR9iRo4Q8?g_st=ic                                                                                                                                                                                                                                    |
| Visible in listing photos | Cable crossover/functional trainer, benches, dumbbells, mats, mirrors, brick-pattern walls, large windows, reception                                                                                                                                                                 |
| Membership price          | **₹2,000/month, negotiable** (owner-provided, 2026-12-17) — the only approved price figure                                                                                                                                                                                           |
| Amenities / trainers      | Standard amenities approved (2026-12-17): AC training floor, free weights & dumbbells, cable machines, benches, beginner-friendly guidance, certified trainer guidance, flexible early timings, near SRKR Engineering College, WhatsApp support; no named profiles or further extras |
| Trial                     | Trial enquiry approved (2026-12-17); **no free-trial promise** — availability/terms confirmed by the gym on WhatsApp                                                                                                                                                                 |
| Language                  | English page + Telugu WhatsApp enquiry link; full Telugu interface not required (owner, 2026-12-17)                                                                                                                                                                                  |
| Social / domain           | YouTube/Instagram client-handled; custom domain later/skipped (owner, 2026-12-17)                                                                                                                                                                                                    |

Reviews on the site are **paraphrased** and attributed by first name (Manu, Honey,
Govardhan) as Google reviews — never long verbatim quotes.

## Not verified — do not publish without owner confirmation

- Any price other than ₹2,000/month negotiable: quarterly/annual plans,
  joining fees, student offers, discounts, freeze/refund policy
- "Free trial" or any guaranteed trial terms (enquiry only, see above)
- Trainer names, individual qualifications/photos, class timetable
- Personal training / diet plan availability and pricing
- Specific amenities beyond the approved standard list above
  (parking, lockers, showers, Wi-Fi…) unless individually confirmed
- Social media handles (client supplies official URLs when ready)

Training-zone copy is phrased from listing photos + review themes ("listing photos
show…", "reviewers call it beginner-friendly"), not as guaranteed services.

## Where facts live (keep in sync)

1. `src/config/gym.ts` — typed facts for logic (hours, phone, geo, rating).
2. `index.html` — the same facts as static copy + JSON-LD for SEO/no-JS.
3. `scripts/validate.mjs` — fails `npm run check` if built HTML loses a required
   fact, gains an unapproved price figure (only ₹2,000/month negotiable is
   approved), promises a free trial, or states Sunday closing as 10 PM.

When a fact changes: update config + HTML + JSON-LD together, run `npm run check`,
and note the source in the commit/PR (use the _Content update_ issue template).

## Images

Page imagery is AI-generated illustrative imagery, disclosed on-site —
never caption it as the actual gym. Real photos live on the Google Maps
listing, linked from the site. Real photography is optional (owner,
2026-12-17); if supplied, replace with owner-approved photos (keep
`srcset`, lazy loading and descriptive alt text) and update
docs/ASSETS.md.

## Owner-content slots — how real content is added

`src/config/gym.ts` ends with typed, currently-empty slots. The UI hides the
related sections while they are empty and renders them when populated — no
restructuring. In the same change, update the mirrored static copy in
`index.html` and run `npm run check` (the validator guards fact drift and
blocks invented claims).

Example shapes below are **examples only — not live data**. Never copy an
example value into production.

```ts
// Real photos (replace illustrative stock; keep alt text honest)
OWNER_PHOTOS = [
  { src: 'photos/floor-1.webp', alt: 'WILDHUB free-weight area', caption: 'Free weights' },
];

// Pricing (owner-confirmed text only; approved 2026-12-17)
PRICING_PLANS = [
  {
    name: 'Monthly',
    priceLabel: '₹2,000/month, negotiable',
    duration: '1 month',
    benefits: ['Standard amenities', 'Certified trainer guidance'],
    featured: true,
  },
];

// Trainer profiles (real people, real qualifications)
TRAINER_PROFILES = [
  {
    name: 'Example Name',
    role: 'Head Trainer',
    qualifications: ['Example certification'],
    photoSrc: 'photos/trainer.webp',
  },
];

// Transformations (only with written member consent on file)
TRANSFORMATIONS = [
  { memberLabel: 'Member, 6 months', resultSummary: 'Example result', consentConfirmed: true },
];

INSTAGRAM_URL = 'https://www.instagram.com/example-handle/';
TRIAL_OFFER = { enabled: true, label: 'Example trial label', terms: 'Example terms' };
```

### Photo shot list for the owner

Wide floor shot · dumbbell rack · cable crossover · benches · mirrors/mats ·
reception · exterior/signage · trainers coaching (with permission) ·
members training (with permission). Landscape, well-lit, no filters that
misrepresent the space. WebP/AVIF, hero ≥1600px wide, gallery ≥1200px.

### What stays forbidden until verified

Any price beyond ₹2,000/month negotiable, discounts, free-trial or
guaranteed trial terms, named trainer credentials, transformation claims,
social handles and specific amenities must never be guessed — the
validator fails the build on invented-price patterns and
free-trial/discount/guarantee wording.
