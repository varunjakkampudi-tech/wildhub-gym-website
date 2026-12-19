# Quality Scorecard & Production-Readiness Checklist

Honest scoring, split into what engineering controls vs what only the gym
owner can supply. Nothing here is marked verified without evidence; targets
stay labelled as targets until measured on the deployed site.

## Current status — v6.8.1 (2026-12-19)

Owner decisions recorded 2026-12-17 (docs/OWNER_REQUIREMENTS.md) close the
authenticity gaps that were publishable: membership **₹2,000/month,
negotiable** (owner-provided), standard amenities and certified trainer
guidance approved, trial enquiry approved with **no free-trial promise**.
Full Telugu interface not required (Telugu WhatsApp link retained);
YouTube/Instagram client-handled; custom domain later/skipped; real
photos optional (training-zone visuals; original gym photographs on Google Maps). Remaining
gates are named under "Readiness" below — automated checks passing
does not close them. Search Console VERIFIED
2026-12-17 via owner Gmail; sitemap submitted (initial “Couldn't
fetch” pending Google read). Google rating 5.0/43 re-verified on Maps
2026-12-17. v6.1.0 polish: all six v5-open items closed.
v6.2.0 polish: no release-blocking defect; pricing
correction verified (₹2,000/month the only advertised numerical price).
v6.2.0: hero + membership CTAs read "Ask About Plans on WhatsApp".
v6.5.0: client sign-off pack, domain migration plan and device
verification protocol added. v6.6.0: full-section UI audit fixes
(membership alignment, mobile hero spacing). v6.7.0: selected dark
energetic mobile/tablet hero, lazy-image fade-in, themed 404,
breakpoint audit 320-1440px. v6.8.0: free scheduled health-check
workflow (every 6 hours) plus health script and monitoring guide;
Safari/Firefox compatibility prefixes/fallbacks; review-names owner
confirmation added to sign-off pack. v6.8.1: documentation brought
current with v6.8 evidence (2026-12-19).
Physical device tested by the owner on 2026-12-19 (owner-reported;
no device details recorded). Remaining 1%: final client sign-off,
domain purchase/migration after approval, and sitemap processing
confirmation. Screen-reader speech (NVDA/VoiceOver/TalkBack) and
Safari/Firefox engine verification remain open checks for the client
sign-off period and are not counted in the 1%.

### Readiness: 99%, with the remaining 1% named

100% would mean every gate below is closed. It is not claimed.
Automated evidence (re-verified 2026-12-19; detailed table dated 2026-12-18, local headless Chrome against the
production build; the same gates run in CI):

| Check                  | Command               | Result (2026-12-18, re-verified 2026-12-19)                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests             | `npm test`            | 90 passed                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Accessibility          | `npm run test:a11y`   | axe-core 4.14.1, WCAG 2.0/2.1/2.2 A+AA tags: 0 violations at 1440×900 and 390×844 (details expanded). Incomplete (axe cannot decide): color-contrast ×133 desktop / ×123 mobile, mostly text over photography; manual contrast check covered 185/182 solid-background text elements, skipped 77 over image/gradient — those are not claimed as passes                                                                             |
| Keyboard               | `npm run test:a11y`   | 68 Tab stops desktop and mobile; skip link first; nav/menu, hero CTA, filters, gallery, form fields/submit, FAQ, footer and mobile action bar reached; every stop `:focus-visible` with outline; lightbox Enter/Escape with focus return                                                                                                                                                                                          |
| Zoom reflow            | `npm run test:a11y`   | No horizontal overflow at 720×450 (200% of 1440×900), 360×225 (400%) and 320×256; focused controls not obscured by header/action bar; footer clears the bar. Viewport emulation approximates zoom in CSS pixels — it is not the browser zoom UI                                                                                                                                                                                   |
| End-to-end scenarios   | `npm run test:e2e`    | All six enquiry interests construct correct WhatsApp URLs (intercepted, nothing sent); empty submit errors + focus; blocked-popup fallback link; privacy (12 same-origin requests, no cookies/storage/iframes before map tap, embed only after tap); offline-after-load handoff; slow-network headline/CTA in DOM ~210ms; blocked images/fonts keep layout; forced-colors borders/outlines; reduced-motion disables smooth scroll |
| Geometry + screenshots | `npm run test:visual` | Hero fit 320–430px (headline right edges 288/322/335px at 320/360/375px), screenshot pixel baselines                                                                                                                                                                                                                                                                                                                              |
| Lighthouse CI floors   | `.lighthouserc*.json` | ≥0.95 every category, SEO 1.0, mobile + desktop (raised 2026-12-18). Local LHCI 2026-12-18 assertions passed; Accessibility/Best Practices/SEO 100 every run; Performance varied with local CPU (desktop 62/98/100, mobile 89/94/98) — the floor is a gate, not a guarantee per run                                                                                                                                               |

Dated live measurement: PageSpeed 2026-12-17 on the v3.1 build,
mobile + desktop 100/100/100/100, mobile LCP 1.1s, CLS 0.008, TBT 0.
That is a dated result on an older build, not a current claim;
Lighthouse **target** remains 100 in every category
(docs/PERFORMANCE_BUDGET.md).

Physical device was tested by the owner on 2026-12-19
(owner-reported). Not covered by automated gates: Safari/Firefox
engines and screen-reader speech output — open checks for the client
sign-off period. Historical
sections below are dated records and are superseded by this section
where they conflict.

## Baseline (v1, 2026-12-17)

| Area                       | v1 score |
| -------------------------- | -------- |
| Overall                    | 78/100   |
| Content structure          | 88/100   |
| Brand identity & messaging | 75/100   |
| UX structure               | 85/100   |
| Customer conversion        | 82/100   |
| Content authenticity       | 60/100   |
| Feature completeness       | 78/100   |

Core finding: authenticity (generic visuals, paraphrased reviews,
no published prices) is the biggest weakness — not technology.

## Two different percentages

### Technical completion — engineering-controllable

Everything in this column is implemented and gated by `npm run check`
(typecheck, lint, format, 90 unit tests, build, content validator) plus the
browser gates in CI (geometry, screenshots, accessibility, end-to-end).

| Item                                          | Status (v3.2)                                              |
| --------------------------------------------- | ---------------------------------------------------------- |
| Brand identity (logo, palette, typography)    | Done                                                       |
| Reference hero (battle-ropes photo, no video) | Done                                                       |
| Interactive training filters                  | Done                                                       |
| Gallery + accessible lightbox                 | Done                                                       |
| Certified trainer guidance (owner-approved)   | Done (v6)                                                  |
| Review carousel + rating summary              | Done                                                       |
| Membership ₹2,000/month negotiable + enquiry  | Done (v6, owner-provided)                                  |
| BMI + calorie calculators                     | Done, unit-tested                                          |
| Book-a-visit (hours-aware validation)         | Done, unit-tested                                          |
| Live open/closed indicator (IST)              | Done (v1)                                                  |
| Mobile sticky Call/WhatsApp/Directions bar    | Done (v1)                                                  |
| Reduced-motion support                        | Done                                                       |
| SEO: meta/OG/Twitter PNG, canonical, sitemap  | Done                                                       |
| Schema: HealthClub + FAQPage JSON-LD          | Done, validator-checked                                    |
| Accessibility (WCAG 2.2 AA minded)            | axe/keyboard/zoom gates pass 2026-12-18; SR speech pending |
| Performance budget (JS < 15 kB gzip, WebP)    | Met; live PageSpeed 100s (v3.1)                            |
| Security: CSP, no trackers, no stored PII     | Done                                                       |
| CI/CD: quality gate + Pages deploy            | Done (v1)                                                  |

**Overall readiness: 99%** (2026-12-19) — remaining 1% is client
sign-off, domain purchase/migration after approval, and sitemap
processing confirmation; 100% is not claimed until those close.

### Business-content authenticity — owner-dependent

These cannot be engineered. The site is deliberately honest about each gap
(generic zone/equipment copy, "fees on WhatsApp", no invented profiles) and the config
slots in `src/config/gym.ts` render the real sections the moment content is
supplied (see CONTENT_GUIDE.md).

| Item                       | Status at v6 (2026-12-17)                                 |
| -------------------------- | --------------------------------------------------------- |
| Membership price           | Published: ₹2,000/month, negotiable                       |
| Standard amenities         | Approved and described                                    |
| Certified trainer guidance | Approved; no invented named profiles                      |
| Trial                      | Enquiry approved; no free-trial promise                   |
| Real gym photos            | Optional; training-zone visuals; originals on Google Maps |
| Instagram / YouTube        | Client-handled; no guessed links                          |
| Custom domain              | Later/skipped; GitHub Pages URL                           |
| Search Console             | VERIFIED 2026-12-17; sitemap submitted                    |
| Final client approval      | Pending client sign-off                                   |

**Authenticity at v6:** verified facts, rating, hours, location and the
owner-provided price/amenities/trainer-guidance/trial-enquiry wording are
real; imagery remains training-zone visuals (original gym photographs
optional, linked via Google Maps). Historical ~60% figure below is the
pre-v6 record.

## Production-readiness checklist

### Verified locally (evidence: `npm run check`)

- [x] TypeScript strict typecheck
- [x] ESLint + Prettier
- [x] 90 unit tests (open-now, WhatsApp, validation, calculators, booking,
      training filter, config/authenticity guards)
- [x] Production build; JS bundle within budget
- [x] Content validator: verified facts present, no invented prices/offers,
      JSON-LD parses (HealthClub + FAQPage), assets exist
- [x] Forms validate with inline, screen-reader-associated errors
- [x] Sunday booking restricted to morning slots (unit-tested)
- [x] Calculator boundaries + BMR floor for fat-loss targets (unit-tested)

### Measured Lighthouse (live v2, PageSpeed Insights, 2026-12-17)

- First v2 run: Mobile Performance 99, Accessibility 100, Best Practices
  100, SEO 100 (CLS 0.023, improved from 0.109 in v1; FCP/LCP 1.7s; TBT 0);
  Desktop 100 / 100 / 100 / 100.
  Analysis: https://pagespeed.web.dev/analysis/https-varunjakkampudi-tech-github-io-wildhub-gym-website/svlzxfdti9j5bl2xh39sf2?form_factor=mobile
- Final run after image/mobile fixes (2026-12-17 11:43 IST):
  **Mobile 100 / 100 / 100 / 100, Desktop 100 / 100 / 100 / 100**
  (mobile FCP/LCP/Speed Index 1.1s, TBT 0ms, CLS 0.023; image-delivery
  opportunity down 239 KiB → 57 KiB, hero compression only).
  Analysis: https://pagespeed.web.dev/analysis/https-varunjakkampudi-tech-github-io-wildhub-gym-website/gm273oylutka473nhand6h?form_factor=mobile
- Follow-ups applied after measurement: duplicate hero download removed
  (video poster dropped; hero img already present), training/gallery/about
  images server-cropped to display aspect with smaller srcset candidates,
  pulse/eyebrow animations converted to transform/opacity only.
  Google Fonts CSS remains render-blocking by design: the async pattern
  needs an inline handler the strict CSP blocks, and self-hosting would
  add binary font files; preload + preconnect are in place and the
  measured mobile score reached 100 in the final run above.

### Live-QA fixes (2026-12-17, evidence: live desktop QA screenshots + local `npm run check`)

- [x] Training-card text contrast: stronger scrim gradient + image
      darkening + text shadow on every zone card (bright-window photo was
      washing out white text); gallery captions similarly strengthened
- [x] Membership comparison moved inside the section container (was flush
      to viewport edges); table scrolls horizontally inside its container
      on mobile, keyboard-focusable scroll region
- [x] Section spacing rhythm tightened (`--space-section` max 8rem →
      4rem per side; adjacent-section gaps no longer disconnected)
- [x] Untouched form fields no longer present as invalid: `required`
      replaced with `aria-required` + "(required)" labels, `novalidate`
      kept, `aria-invalid` set only after a submit attempt and cleared
      on edit (enquiry, calculator and visit forms)
- [x] Trust stats (5.0★, 43 reviews) render final values immediately —
      numeric count-up removed so no misleading intermediate figures;
      subtle entrance animation only, reduced-motion safe
- [x] Hero media CLS hardening: reserved absolute media layer with
      background + containment, aspect-ratio on hero/card images
- [x] Google Fonts CSS preloaded (async stylesheet pattern avoided: it
      needs an inline handler, which the strict CSP blocks)
- [x] Image `sizes` capped to actual card widths; 640w hero candidate
      added so mobile does not download the desktop hero

### Manual accessibility fixes (2026-12-17, from live keyboard/a11y-tree pass)

Keyboard-only journey on the live site verified: skip link, logical focus
order with visible indicators, training filters (aria-pressed + status),
gallery lightbox open/Esc/focus-return, calculator + visit + enquiry
validation with focus to first invalid field, FAQ toggling, heading
hierarchy and landmarks. Defects found there, fixed locally (pending
deploy + live re-verification):

- [x] Review prev/next controls hidden when the track does not overflow
      (desktop: all reviews fit); shown and end-disabled when scrollable,
      updated on resize/scroll; track focusable + labelled only while
      scrollable
- [x] Required state consistent across calculator, book-a-visit and
      enquiry forms: "(required)"/"(optional)" in every label +
      `aria-required="true"` on all 13 required fields incl. selects/date;
      native `required` still avoided (invalid-before-interaction);
      error grammar fixed ("an age")
- [x] Explicit `role="banner"` / `role="contentinfo"` on the top-level
      header/footer so landmarks are exposed everywhere
- [x] Live regions present in DOM before changes: filter status,
      calculator status (results + error summary), visit/enquiry status,
      lightbox counter — all `role="status"` + `aria-live="polite"`
- [x] Lightbox ArrowLeft/ArrowRight (plus Home/End) navigate via a
      document-level handler guarded by `dialog.open`; focus lands on
      the close button on open and returns to the thumbnail on close
- [x] FAQ summary strong `:focus-visible` outline; `scroll-margin-top`
      on sections so the sticky header never covers anchor targets
- [x] Per-card "Ask trainer" links carry distinct aria-labels; header nav
      targets raised to 44px; footer/inline links padded to >=24px
      (WCAG 2.2 AA target size)
- [x] Hero photo/video confirmed decorative (`alt=""`, `aria-hidden`,
      documented in markup) — headline carries the content

Still unverified at that date: screen-reader speech output
(NVDA/VoiceOver/TalkBack), real iOS Safari + Android Chrome device
pass, WhatsApp deep-link + social-preview behaviour on a phone.
Zoom reflow is covered since 2026-12-18 by `npm run test:a11y`
(200%/400% CSS-pixel equivalents; see Current status). CI Lighthouse
floors are ≥0.95 in every category (SEO 1.0) mobile + desktop since
2026-12-18 (see Lighthouse CI gate below).

### To verify on the live site after deploy (maintainer)

- [x] Lighthouse (mobile + desktop) measured 2026-12-17 — see measured
      scores above; re-measure after each significant change
- [x] Real-device pass: physical device tested by the owner on 2026-12-19 (owner-reported)
- [x] Keyboard-only journey: nav → filters → gallery lightbox → forms
      (2026-12-17 live pass; fixes above pending live re-verification)
- [ ] WhatsApp deep links open with correct prefilled text on a phone
- [ ] Social preview renders the PNG card (WhatsApp share test)
- [x] Screenshots captured to `docs/screenshots/` (desktop/tablet/mobile,
      2026-12-17) and linked from README
- [x] Mobile header QA from screenshots: brand lockup single-line,
      Join Now no wrap, floating WhatsApp hidden below 56rem where the
      sticky action bar already carries it (was covering hero text)
- [ ] Broken-link sweep (Maps, wa.me, tel:, anchors)

### Browser compatibility

Modern evergreen browsers (Chrome, Edge, Firefox, Safari current/previous).
Graceful degradation: no-JS keeps full content and links; no `<dialog>`
support leaves gallery images visible without lightbox; no IntersectionObserver
keeps content visible; reduced-motion disables animation;
no hero video is shipped.

### Owner dependencies (v6 — remaining only)

1. Final client approval of the live site
2. ~~Real-device pass~~ — done, owner-tested 2026-12-19
3. Custom domain — later/skipped by owner decision
4. YouTube/Instagram — client handles accounts and supplies URLs
5. Real photography — optional (see CONTENT_GUIDE.md shot list)

### Live re-verification (2026-12-17, commit d242648)

Keyboard re-check live: carousel dead buttons gone at desktop, required
labels present, lightbox arrows + Esc focus-return pass, FAQ focus outline
strong, gallery anchor clears sticky header, distinct "Ask trainer" names.
The QA browser's accessibility-tree renderer does not expose
banner/contentinfo/status roles or aria-required on selects/date, but the
served HTML was verified directly: role="banner" ×1, role="contentinfo" ×1,
role="status" + aria-live="polite" ×5, aria-required="true" ×13 (all
required fields incl. selects and date). Screen-reader speech itself
remains unverified. Residual fix after re-check: scroll-margin-top extended
to all focusable elements so lightbox focus-return cannot hide content
under the sticky header.

### Lighthouse CI gate (added 2026-12-17)

`.github/workflows/lighthouse.yml` + `.lighthouserc.json` /
`.lighthouserc.mobile.json`: desktop and mobile jobs, 3 runs each,
median asserted on every push/PR. Thresholds since 2026-12-18:
**≥0.95 in every category (Performance, Accessibility, Best
Practices), SEO 1.0**, CLS ≤0.1, TBT ≤300ms, plus audit-level errors
for console errors, deprecated APIs, doctype/charset and
permission-on-start audits. Earlier lower floors (mobile Performance
≥0.90, Best Practices ≥0.75) are retired: media and fonts are
self-hosted, so the third-party-cookie failures that once capped
Best Practices no longer occur. Local LHCI verification 2026-12-18:
assertions passed on both configs; Accessibility, Best Practices
and SEO scored 100 in all six runs; Performance varied with local
CPU load (desktop 62/98/100, mobile 89/94/98), so a Performance
floor failure on a loaded runner is possible and must be
investigated, not assumed away. GitHub Pages still cannot set
custom security headers — a platform limit for header-based
audits, tracked with the deferred custom domain.

### v3 reference redesign (2026-12-17)

Header/hero/feature-strip rebuilt to the approved reference composition.
Matched: header structure, eyebrow+rule, italic headline, dual CTAs,
rating row, 4-item strip. Exceeded: live Open Now/Closed pill (real hours),
verified 5.0/43 rating (reference mockup showed a wrong 4.8 — validator now
blocks it), Training dropdown keeping Calculators/Book a Visit reachable,
live status/call/directions meta line. Deviated: Anton+skew instead of a
new italic font (zero extra download); hero athlete is a training-zone visual
until original gym photographs arrive; conditional hero video removed in v3 so the battle-ropes
reference imagery is never covered (also removes a third-party media cookie).
Full checklist:
docs/PRODUCTION_CHECKLIST.md.

### v3.1 hardening (2026-12-17)

v3 had already fixed header/hero/feature-strip/video/
badges. Remaining P0/P1 items were validated in code first: nine valid,
one invalid (item 02 hamburger — it exists; 320px fit re-checked in CSS).
Fixed: calculator adults-18+ gate + share preview (never auto-sent),
no-JS form privacy (hidden-until-JS + noscript contact), elapsed-slot
rejection + Sunday slot filtering, membership reframed as enquiry
questions, accurate privacy notice + click-to-load Map facade,
aggregateRating removed from schema, all infinite motion removed
(reveal transform-only), floating WhatsApp after-hero only (removed v3.2), "Training
Guidance" rename, About image dedupe, compact hours summary, asset
inventory (docs/ASSETS.md), runbook (docs/RUNBOOK.md), CI thresholds
raised (Perf ≥0.95, SEO 1.0; BP ≥0.75 documented). Full disposition:
docs/PRODUCTION_CHECKLIST.md §12. Deployed as 728305d: pipeline green,
live QA passed (age-17 rejection, Sunday/elapsed slots, map facade, hero
CTAs in viewport), PageSpeed 100/100/100/100 mobile + desktop, CLS 0.008.

### v3.2 refinement (2026-12-17)

Live v3.1 assessment: items 01..10
= 7 closed, item 02 withdrawn (hamburger was visible), item 08/item 10 partial
(mobile CI, single-source config). Qualitative scores v3.1: technical 96,
brand 88, desktop UI 88, mobile UI 83 (provisional), consistency 85,
conversion 90, repo 94, authenticity 60. Items 11..17 fixed
in v3.2: gallery caption (battle ropes), floating WhatsApp removed,
calculator stale-result invalidation + rough-estimate framing
(professional validation still pending — Partial, not claimed), docs
synchronised (item numbering unified), hero/gutter/
heading/training-grid refinement, membership/FAQ density + rating
repetition trimmed, mobile Lighthouse CI gate added (Perf ≥0.90).
58 unit tests; validator guards caption/floating-button/rating-claim.
Screenshots to recapture after v3.2 deploy. Full disposition:
docs/PRODUCTION_CHECKLIST.md §13.

### v3.3 mobile CLS / overflow fix (2026-12-17)

First mobile LHCI run: Performance 0.74, CLS 0.2607 (identical all
3 runs) while PageSpeed mobile measured CLS 0.008. Reproduced
locally with headless Chrome + delayed webfonts: CLS 0.277, single
shift at font swap — fallback sans wrapped the hero headline to
3 lines, Anton to 2, hero shrank ~54px, shifting hero media +
feature strip. Fix: self-hosted Anton/Manrope latin subsets
(same-origin, `src/styles/fonts.css`) + metric-matched local
fallbacks (`size-adjust`) + nowrap headline lines + reserved
hero sub/rating/meta heights, reserved form-slot heights
(hidden-until-JS forms), reserved review-carousel controls,
hero image preload. Result with fonts artificially delayed 900ms:
CLS 0.0042 at 412px, 0.0074 at 320px. Local LHCI mobile (1 run,
headless Chrome): Performance 0.94, CLS 0.0042, LCP 1.62s
(console-error audit fails locally only because Pexels is blocked
in this sandbox). LHCI now serves `dist` via
`scripts/serve-dist.mjs` (gzip + immutable hashed assets, GitHub
Pages parity; python http.server served 116 kB HTML uncompressed
vs 19 kB gzipped in production). Thresholds unchanged.

Also fixed: 320px horizontal overflow (page 330px — timings split
grid track forced by hours-table min-content; `minmax(0,1fr)`
tracks, `min-width:0` grid items, fixed-layout hours table,
wrapping summary rows; scrollWidth now 320 at 320px viewport) and
mobile hero meta (2-row grid, separator dots hidden when stacked,
body/hero bottom clearance for the sticky action bar + safe area).
CI re-run pending parent push (binary woff2 files need web upload).

### v4.0 consolidation (2026-12-17)

v4.0 fixes every code-fixable item; disposition in
§14 of docs/PRODUCTION_CHECKLIST.md. Evidence: 68/68 tests,
validator green with new guards (no Pexels host, no listing-analysis
copy), built HTML 77.74 kB (gzip 14.94), CSS 37.47 kB (gzip 8.55),
JS 19.94 kB (gzip 7.06), self-hosted images 731 KB total.
Sections 15 → 11, DOM ≈922 → ≈646 nodes. Page-height/Lighthouse
re-measurement pending parent live verification — not claimed here.
Screenshots predate v4 and must be recaptured after deploy.
