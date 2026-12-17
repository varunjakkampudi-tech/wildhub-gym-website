# WILDHUB Gym — V5 verification (2026-12-17)

Independent re-review of the deployed v5.0.0 site (commit `535558a`)
by the external reviewer (Bro / ChatGPT, owner's single WILDHUB
session). This file records the verdict and maps the reviewer's
WH-01..49 IDs to this repo's V5-WH-01..49 checklist in
`docs/PRODUCTION_CHECKLIST.md` §15 — the two numberings are different
lists and must not be mixed.

## Verdict

- **Score: 9.4/10** — production-ready technically/design-wise,
  subject to business (owner) verification. No v6 redesign needed;
  a small v5.1 polish release was recommended.
- Reviewer checklist: **30 closed / 6 open / 13 owner-blocked**
  (developer-controlled completion 30/36 = 83.3%).
- Headline clipping (the v4 critical defect) independently measured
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

## Reviewer open items (6) and v5.1 disposition

| ID    | Item                                      | Disposition                                                                                                                                                                                                                                                                                                  |
| ----- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| WH-09 | Screenshot regression tests               | Done in v5.1: committed pixel baselines in `tests/screenshots/` (7 shots) diffed by `scripts/check-screenshots.mjs` (pixelmatch, 0.5% tolerance, fixed clock + reduced-motion determinism); capture gate also uploads 8-viewport artifacts. Local Chrome: 0.000% diff twice, intentional perturbation fails. |
| WH-13 | Replace inconsistent stock imagery        | Done in v5.1: 600/1200 variants shipped for all six; training cards, trainer section and gallery supporting tiles wired to the AI set; stock variants removed (validator blocks stock filenames); masters source-only in docs/assets-master/.                                                                |
| WH-14 | Consistent photographic color grading     | Done in v5.1: single AI set with shared CSS grade across training/gallery/trainer/membership imagery.                                                                                                                                                                                                        |
| WH-27 | Responsive visual testing beyond geometry | Done in v5.1: geometry (320–430px incl. short heights, sticky-bar overlap) + pixel baselines (320/390/768/1440) + capture gate (320–1440).                                                                                                                                                                   |
| WH-32 | Production checklist sync                 | Done in v5.1: §15 pending-verification rows closed with this evidence; this mapping added.                                                                                                                                                                                                                   |
| WH-33 | Recapture v5 screenshots                  | Done in v5.1: docs/screenshots recaptured (desktop 1440×900, tablet 768×1024, mobile 390×844, mobile-small 320×568 JPGs) and README updated.                                                                                                                                                                 |

## Owner-blocked (13) — never fabricated

Authorized gym reference images, AI reconstruction accuracy, verified
fees, confirmed plans, trainer info, amenities, trial availability,
Instagram URL, Google rating/review confirmation, native Telugu
review, custom domain (deferred by owner), Search Console, final
business approval. See `docs/OWNER_REQUIREMENTS.md`.
