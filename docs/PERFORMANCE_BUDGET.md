# WILDHUB Gym — Performance Budget (v6)

Targets, why they exist, and how each is enforced. Evidence is dated —
a budget without a recent measurement is a hope, not a result.
**Lighthouse target: 100 in every category, mobile and desktop.** CI
thresholds below are regression floors that fail the build, not the
target. Dated evidence: PageSpeed 2026-12-17 (v3.1 build, labelled as
such) mobile + desktop 100/100/100/100, mobile LCP 1.1s, CLS 0.008,
TBT 0; Lighthouse workflow green on v5 commit 535558a; geometry gate
320–430px with headline right edges 288/322/335px at 320/360/375px and
no horizontal overflow 320–1440px (docs/V5_VERIFICATION.md). Re-measure
PageSpeed after significant changes and update this file + README +
QUALITY.md together. v6 content (₹2,000/month negotiable, amenities,
certified trainer guidance, trial enquiry) is text-only and adds no
assets, requests or runtime dependencies.

## Targets

| Metric                           | Budget                               | Enforced by                                                                           |
| -------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------- |
| Lighthouse Performance (mobile)  | 100 target; ≥ 95 CI floor            | `.lighthouserc.mobile.json` in Lighthouse workflow                                    |
| Lighthouse Performance (desktop) | 100 target; ≥ 95 CI floor            | `.lighthouserc.json`                                                                  |
| Lighthouse Accessibility         | 100 target; ≥ 95 CI floor            | Both LHCI configs                                                                     |
| Lighthouse SEO                   | = 100                                | Both LHCI configs                                                                     |
| Lighthouse Best Practices        | 100 target; ≥ 95 CI floor (see note) | Both LHCI configs                                                                     |
| LCP (lab, mobile)                | ≤ 2.5s                               | LHCI + PageSpeed spot checks                                                          |
| CLS                              | ≤ 0.1                                | LHCI; self-hosted fonts, reserved heights                                             |
| TBT                              | ≤ 200ms                              | LHCI (zero-framework JS keeps this near 0)                                            |
| Hero image, mobile 480w          | < 150KB                              | Validator (`hero-mobile-480*`)                                                        |
| Hero image, desktop 1600w        | < 250KB                              | Validator (`hero-desktop-1600*`)                                                      |
| Thumbnails `*-600*`              | < 60KB each                          | Validator                                                                             |
| Master images in `dist/`         | 0                                    | Validator (any `*-master*` fails)                                                     |
| Runtime JS dependencies          | 0                                    | package.json has no `dependencies`; review discipline                                 |
| Third-party requests on load     | 0                                    | Self-hosted fonts/images; map click-to-load; CSP; `npm run test:e2e` privacy scenario |
| Hero text overflow 320–430px     | 0px                                  | `npm run test:geometry` + visual.yml workflow                                         |

Best Practices / floors note: every category floor is ≥0.95 on
mobile and desktop since 2026-12-18 (SEO stays 1.0); earlier lower
floors (mobile Performance ≥0.90, Best Practices ≥0.75) are retired.
Local LHCI verification 2026-12-18 (3 runs each, assertions passed):
Accessibility, Best Practices and SEO scored 100 in every run;
Performance varied with local CPU load (desktop runs 62/98/100,
mobile 89/94/98), so the ≥0.95 Performance floor is a CI gate to
watch, not a claim that every local run clears it. GitHub Pages
still cannot set custom security headers; that remains a platform
limit for header-based audits, separate from these category scores.
Re-measure on the live site after significant changes.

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
