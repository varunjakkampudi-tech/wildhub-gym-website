# WILDHUB Gym — V5 verification (2026-12-17)

Verification of the deployed v5.0.0 site (commit `535558a`). This
file records the outcome and maps items 01..49 to the v5 items
01..49 checklist in `docs/PRODUCTION_CHECKLIST.md` §15 — the two
numberings are different lists and must not be mixed.

## Outcome

- Production-ready technically/design-wise, subject to business
  (owner) verification. No v6 redesign needed; a small v5.1 polish
  release followed.
- Checklist: **30 closed / 6 open / 13 owner-blocked**
  (developer-controlled completion 30/36 = 83.3%).
- Headline clipping (the v4 critical defect) measured
  fixed at 320/360/375px (right edges 288/322/335px), eyebrow and
  rating single-line, no horizontal overflow 320–1440px, 200% zoom
  reflow OK, keyboard/lightbox/form-label checks passed, all six
  full-resolution gallery images decode, OG image 1200×630 decodes.

## Pipeline evidence — commit 535558a (all success)

| Workflow               | Run | Result  |
| ---------------------- | --- | ------- |
| Visual geometry        | #2  | success |
| Lighthouse             | #28 | success |
| CI                     | #40 | success |
| Deploy to GitHub Pages | #26 | success |

## Open items (6) and v5.1 disposition

| ID      | Item                                      | Disposition                                                                                                                                                                                                                                                                                                  |
| ------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| item 09 | Screenshot regression tests               | Done in v5.1: committed pixel baselines in `tests/screenshots/` (7 shots) diffed by `scripts/check-screenshots.mjs` (pixelmatch, 0.5% tolerance, fixed clock + reduced-motion determinism); capture gate also uploads 8-viewport artifacts. Local Chrome: 0.000% diff twice, intentional perturbation fails. |
| item 13 | Replace inconsistent stock imagery        | Done in v5.1: 600/1200 variants shipped for all six; training cards, trainer section and gallery supporting tiles wired to the training-zone visual set; retired variants removed (validator blocks retired filenames); masters source-only in docs/assets-master/.                                          |
| item 14 | Consistent photographic color grading     | Done in v5.1: single visual set with shared CSS grade across training/gallery/trainer/membership imagery.                                                                                                                                                                                                    |
| item 27 | Responsive visual testing beyond geometry | Done in v5.1: geometry (320–430px incl. short heights, sticky-bar overlap) + pixel baselines (320/390/768/1440) + capture gate (320–1440).                                                                                                                                                                   |
| item 32 | Production checklist sync                 | Done in v5.1: §15 rows closed with this evidence; this mapping added.                                                                                                                                                                                                                                        |
| item 33 | Recapture v5 screenshots                  | Done in v5.1: docs/screenshots recaptured (desktop 1440×900, tablet 768×1024, mobile 390×844, mobile-small 320×568 JPGs) and README updated.                                                                                                                                                                 |

## Owner-blocked (13) at v5 — v6 disposition (2026-12-17)

At v5 these were owner-blocked and never fabricated: authorized gym
reference images, visual accuracy, verified fees, confirmed
plans, trainer info, amenities, trial availability, Instagram URL,
Google rating/review confirmation, native Telugu review, custom domain,
Search Console, final business approval.

Owner decisions on 2026-12-17 (docs/OWNER_REQUIREMENTS.md) closed them
for v6.0.0: membership **₹2,000/month, negotiable** published; standard
amenities and certified trainer guidance approved; trial enquiry
approved with no free-trial promise; full Telugu interface not
required; YouTube/Instagram client-handled (no developer creation, no
guessed handles); custom domain later/skipped; real photos optional
(training-zone visuals; original gym photographs on Google Maps, real photos on Google Maps).
Search Console was then **VERIFIED 2026-12-17** via owner Gmail
(HTML-file method) and the sitemap submitted (initial “Couldn't fetch”
pending Google's first read). Remaining only: domain-later /
social-client / final approval / real-device pass.

## v6.1 follow-up (2026-12-17)

Live v6.0.0 (commit `292e77d`, all four workflows green): all six
developer items
open at v5 (item 09, item 13, item 14, item 27, item 32, item 33) closed; headline
fits 320–430px, no overflow to 1440px, form/gallery/labels rechecked.
No new release-blocking frontend defect. Google rating **5.0 from 43
reviews re-verified on Google Maps 2026-12-17**. Search Console
**VERIFIED 2026-12-17**, sitemap submitted (initial “Couldn't fetch”
pending Google read). v6.1.0 polish: desktop hero
athlete brightened (right side only), gallery single introduction + one
Maps link, membership chips shortened. Remaining: custom domain later,
client social, final client approval, real-device pass (iOS Safari +
Android Chrome).

## v6.2 follow-up (2026-12-17)

Live v6.1.0 (commit `189cc67`, CI / Deploy / Lighthouse / Visual
regression all green): all three visual items closed (desktop athlete visibility, single
gallery disclosure, shorter membership chips); **no release-blocking
defect** in tested flows. Headline re-measured fitting 320/360/375px
(longer line right edges 288/322/335px), document width matched the
viewport 320–1440px, trial entry point exercised at 320×568, no
missing internal anchors.

Pricing correction verified: **₹2,000/month is the only advertised
numerical membership price** across visible copy, URL-decoded WhatsApp
links and structured data (`2000` / `INR`); quarterly, annual, student
and personal training are enquiry options. The earlier QA note of
published quarterly/annual prices was unsupported by the deployment.

Search Console verification file, `robots.txt` and `sitemap.xml`
confirmed HTTP 200. Sitemap **processing** remains a
follow-up: initial "Couldn't fetch" recorded; submission and
successful processing are separate milestones — recheck after Google's
next read and update docs with the resulting status.

v6.2.0 polish: hero
and membership-panel CTAs now read "Ask About Plans on WhatsApp"
(monthly fee already displayed); WhatsApp messages/pricing unchanged.

Remaining before sign-off: physical iOS Safari + Android Chrome pass
(sticky Call/Chat/Directions, gallery swipe/close, visit + trial
WhatsApp handoff message inspection), sitemap processing confirmation,
final client approval and official social URLs, custom domain deferred.
Recommendation: keep live, proceed to real-device pass and
client approval; no visual redesign reopened.
