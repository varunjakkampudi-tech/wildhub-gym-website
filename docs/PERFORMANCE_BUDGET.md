# WILDHUB Gym — Performance Budget (v5)

Targets, why they exist, and how each is enforced. Evidence is dated —
a budget without a recent measurement is a hope, not a result. Latest
full evidence: PageSpeed 2026-12-17 (v3.1) mobile + desktop
100/100/100/100, mobile LCP 1.1s, CLS 0.008, TBT 0 — **re-measure after
the v5 deploy** (AI hero imagery changes the LCP element) and update
this file + README + QUALITY.md together.

## Targets

| Metric                           | Budget          | Enforced by                                           |
| -------------------------------- | --------------- | ----------------------------------------------------- |
| Lighthouse Performance (mobile)  | ≥ 90 (CI gate)  | `.lighthouserc.mobile.json` in Lighthouse workflow    |
| Lighthouse Performance (desktop) | ≥ 95 (CI gate)  | `.lighthouserc.json`                                  |
| Lighthouse Accessibility         | ≥ 95            | Both LHCI configs                                     |
| Lighthouse SEO                   | = 100           | Both LHCI configs                                     |
| Lighthouse Best Practices        | ≥ 75 (see note) | Both LHCI configs                                     |
| LCP (lab, mobile)                | ≤ 2.5s          | LHCI + PageSpeed spot checks                          |
| CLS                              | ≤ 0.1           | LHCI; self-hosted fonts, reserved heights             |
| TBT                              | ≤ 200ms         | LHCI (zero-framework JS keeps this near 0)            |
| Hero image, mobile 480w          | < 150KB         | Validator (`ai-hero-mobile-480*`)                     |
| Hero image, desktop 1600w        | < 250KB         | Validator (`ai-hero-desktop-1600*`)                   |
| Thumbnails `*-600*`              | < 60KB each     | Validator                                             |
| Master images in `dist/`         | 0               | Validator (any `*-master*` fails)                     |
| Runtime JS dependencies          | 0               | package.json has no `dependencies`; review discipline |
| Third-party requests on load     | 0               | Self-hosted fonts/images; map click-to-load; CSP      |
| Hero text overflow 320–430px     | 0px             | `npm run test:geometry` + visual.yml workflow         |

Best Practices note: the ≥0.75 gate (not 0.95) is deliberate and
documented in QUALITY.md — GitHub Pages cannot set custom security
headers, which caps the lab score for a reason that does not exist in
the code. Live PageSpeed measured BP 100 on 2026-12-17. Raising the
gate needs a custom domain + CDN headers (owner-blocked).

## Rules that keep the budget

- **Static first:** content is HTML; TypeScript only enhances. No UI
  framework, no runtime deps — the whole JS payload stays a few KB.
- **Self-host everything:** fonts (woff2 subsets, metric-matched
  fallbacks) and images (responsive WebP) are same-origin. No Google
  Fonts (v3.3 CLS incident), no stock CDN (v4), map iframe only after
  an explicit tap.
- **Reserve space:** width/height on images, reserved hero/form heights,
  nowrap hero lines — layout must not move when assets or JS arrive.
- **LCP discipline:** hero image preloaded with matching srcset,
  `fetchpriority="high"`, sized per breakpoint (480w mobile / 1600w
  desktop variants, budgets above). Everything below the fold is lazy.
- **Compression parity in CI:** `scripts/serve-dist.mjs` serves gzip +
  immutable hashed-asset caching like GitHub Pages, so LHCI measures
  production transfer sizes, not uncompressed local files.

## When a budget breaks

Fix the cause, don't raise the budget. If a change genuinely needs a
larger budget (e.g. owner video), record the trade-off here with the
measurement that justifies it, in the same commit.
