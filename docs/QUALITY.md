# Quality Scorecard & Production-Readiness Checklist

Honest scoring, split into what engineering controls vs what only the gym
owner can supply. Nothing here is marked verified without evidence; targets
stay labelled as targets until measured on the deployed site.

## Current status — v6.2.0 (2026-12-17)

Owner decisions recorded 2026-12-17 (docs/OWNER_REQUIREMENTS.md) close the
authenticity gaps that were publishable: membership **₹2,000/month,
negotiable** (owner-provided), standard amenities and certified trainer
guidance approved, trial enquiry approved with **no free-trial promise**.
Full Telugu interface not required (Telugu WhatsApp link retained);
YouTube/Instagram client-handled; custom domain later/skipped; real
photos optional (AI illustrative imagery disclosed). Remaining only:
final client approval and a real-device pass. Search Console VERIFIED
2026-12-17 via owner Gmail; sitemap submitted (initial “Couldn't
fetch” pending Google read). Google rating 5.0/43 re-verified on Maps
2026-12-17. V6 re-review: 9.6/10, all six v5-open items closed.
V6.1 deep review: **9.7/10**, no release-blocking defect; pricing
correction verified (₹2,000/month the only advertised numerical price).
v6.2.0: hero + membership CTAs read "Ask About Plans on WhatsApp".
Remaining: real-device pass, sitemap processing confirmation, final
client approval/social, custom domain deferred.

Evidence: **81 unit tests**; geometry gate 320–430px (headline right
edges 288/322/335px at 320/360/375px, no overflow 320–1440px) and
screenshot pixel baselines in CI; v5 independent review 9.4/10 with
CI/Deploy/Lighthouse/Visual green on commit 535558a
(docs/V5_VERIFICATION.md). Lighthouse **target is 100 in every
category** (mobile + desktop); dated measurement: PageSpeed 2026-12-17
on the v3.1 build, mobile + desktop 100/100/100/100, mobile LCP 1.1s,
CLS 0.008, TBT 0. CI thresholds are regression floors, not the target
(docs/PERFORMANCE_BUDGET.md). Historical sections below are dated
records and are superseded by this section where they conflict.

## Baseline (independent review of v1, 2026-12-17)

| Area                       | v1 score |
| -------------------------- | -------- |
| Overall                    | 78/100   |
| Content structure          | 88/100   |
| Brand identity & messaging | 75/100   |
| UX structure               | 85/100   |
| Customer conversion        | 82/100   |
| Content authenticity       | 60/100   |
| Feature completeness       | 78/100   |

The review's core finding: authenticity (stock photos, paraphrased reviews,
no published prices) is the biggest weakness — not technology.

## Two different percentages

### Technical completion — engineering-controllable

Everything in this column is implemented and gated by `npm run check`
(typecheck, lint, format, 81 unit tests, build, content validator) plus CI.

| Item                                          | Status (v3.2)                   |
| --------------------------------------------- | ------------------------------- |
| Brand identity (logo, palette, typography)    | Done                            |
| Reference hero (battle-ropes photo, no video) | Done                            |
| Interactive training filters                  | Done                            |
| Gallery + accessible lightbox                 | Done                            |
| Certified trainer guidance (owner-approved)   | Done (v6)                       |
| Review carousel + rating summary              | Done                            |
| Membership ₹2,000/month negotiable + enquiry  | Done (v6, owner-provided)       |
| BMI + calorie calculators                     | Done, unit-tested               |
| Book-a-visit (hours-aware validation)         | Done, unit-tested               |
| Live open/closed indicator (IST)              | Done (v1)                       |
| Mobile sticky Call/WhatsApp/Directions bar    | Done (v1)                       |
| Reduced-motion support                        | Done                            |
| SEO: meta/OG/Twitter PNG, canonical, sitemap  | Done                            |
| Schema: HealthClub + FAQPage JSON-LD          | Done, validator-checked         |
| Accessibility (WCAG 2.2 AA minded)            | Keyboard QA live; SR pending    |
| Performance budget (JS < 15 kB gzip, WebP)    | Met; live PageSpeed 100s (v3.1) |
| Security: CSP, no trackers, no stored PII     | Done                            |
| CI/CD: quality gate + Pages deploy            | Done (v1)                       |

**Technical completion: ~97%** (Bro v3.1 re-review: technical foundation
96/100, visual 88/100, authenticity 60/100 — qualitative, not measured).
Remaining: real-device/screen-reader checks, v3.2 screenshot recapture,
calculator professional validation, owner content. Live PageSpeed v3.1:
100/100/100/100 mobile + desktop (CLS 0.008 mobile); pipeline green on
commit 728305d (CI/Deploy/Lighthouse).

### Business-content authenticity — owner-dependent

These cannot be engineered. The site is deliberately honest about each gap
(labelled stock, "fees on WhatsApp", no invented profiles) and the config
slots in `src/config/gym.ts` render the real sections the moment content is
supplied (see CONTENT_GUIDE.md).

| Item                       | Status at v6 (2026-12-17)                   |
| -------------------------- | ------------------------------------------- |
| Membership price           | Published: ₹2,000/month, negotiable         |
| Standard amenities         | Approved and described                      |
| Certified trainer guidance | Approved; no invented named profiles        |
| Trial                      | Enquiry approved; no free-trial promise     |
| Real gym photos            | Optional; AI illustrative, clearly labelled |
| Instagram / YouTube        | Client-handled; no guessed links            |
| Custom domain              | Later/skipped; GitHub Pages URL             |
| Search Console             | VERIFIED 2026-12-17; sitemap submitted      |
| Final client approval      | Pending client sign-off                     |

**Authenticity at v6:** verified facts, rating, hours, location and the
owner-provided price/amenities/trainer-guidance/trial-enquiry wording are
real; imagery remains disclosed AI-generated illustrative (real photos
optional, linked via Google Maps). Historical ~60% figure below is the
pre-v6 record.

## Production-readiness checklist

### Verified locally (evidence: `npm run check`)

- [x] TypeScript strict typecheck
- [x] ESLint + Prettier
- [x] 81 unit tests (open-now, WhatsApp, validation, calculators, booking,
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

Still unverified: screen-reader speech output (NVDA/VoiceOver/TalkBack),
200% zoom reflow, real iOS Safari + Android Chrome device pass, WhatsApp
deep-link + social-preview behaviour on a phone. CI Lighthouse gate
(`.github/workflows/lighthouse.yml` + `.lighthouserc.json`, desktop preset,
perf >=0.90, a11y/best-practices/SEO >=0.95, CLS <=0.1, TBT <=300ms)
added and green in CI (see Lighthouse CI gate below).

### To verify on the live site after deploy (maintainer)

- [x] Lighthouse (mobile + desktop) measured 2026-12-17 — see measured
      scores above; re-measure after each significant change
- [ ] Real-device pass: iOS Safari + Android Chrome, 320 px reflow, zoom 200%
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
2. Real-device pass (iOS Safari + Android Chrome)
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

`.github/workflows/lighthouse.yml` + `.lighthouserc.json`: desktop preset,
3 runs, median asserted on every push/PR. Thresholds (raised v3.1): Performance ≥0.95,
Accessibility ≥0.95, SEO 1.0, CLS ≤0.1, TBT ≤300ms, plus audit-level
errors for console errors, deprecated APIs, doctype/charset and
permission-on-start audits.

Best Practices category threshold is ≥0.75, deliberately: the first CI run
scored 0.78 (Performance 98, Accessibility 100, SEO 100) with exactly six
failed audits, none in our code — a Pexels/Cloudflare third-party cookie
(`_cfuvid`) + related Issues-panel entries from hotlinked stock media, and
four response-header audits (CSP-as-header, HSTS, COOP, clickjacking) that
GitHub Pages cannot satisfy because it does not allow custom headers (the
CI audit also runs against a local static server). PageSpeed Insights on
the live site measured Best Practices 100 with its audit set. Raising this
threshold requires self-hosting the stock media and/or a custom domain
behind a CDN that can set security headers — tracked as future work, not
hidden. The gate still fails on any regression below these floors.

### v3 reference redesign (2026-12-17)

Header/hero/feature-strip rebuilt to the approved reference composition.
Matched: header structure, eyebrow+rule, italic headline, dual CTAs,
rating row, 4-item strip. Exceeded: live Open Now/Closed pill (real hours),
verified 5.0/43 rating (reference mockup showed a wrong 4.8 — validator now
blocks it), Training dropdown keeping Calculators/Book a Visit reachable,
live status/call/directions meta line. Deviated: Anton+skew instead of a
new italic font (zero extra download); hero athlete is illustrative stock
(Pexels 4164507) until real photos arrive; conditional hero video removed in v3 so the battle-ropes
reference imagery is never covered (also removes a third-party media cookie). Bro re-reviewed the rendered
v3.1: 8.7/10 conditional approval (see v3.2 below). Full checklist:
docs/PRODUCTION_CHECKLIST.md.

### v3.1 Bro-review hardening (2026-12-17)

Bro reviewed v2; v3 had already fixed header/hero/feature-strip/video/
badges. Remaining P0/P1 claims were validated in code first: nine valid,
one invalid (WH-02 hamburger — it exists; 320px fit re-checked in CSS).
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

### v3.2 Bro re-review refinement (2026-12-17)

Bro re-reviewed live v3.1: **8.7/10, conditional approval**; WH-01..WH-10
= 7 closed, WH-02 withdrawn (hamburger was visible), WH-08/WH-10 partial
(mobile CI, single-source config). Qualitative scores v3.1: technical 96,
brand 88, desktop UI 88, mobile UI 83 (provisional), consistency 85,
conversion 90, repo 94, authenticity 60. New findings WH-11..WH-17 fixed
in v3.2: gallery caption (battle ropes), floating WhatsApp removed,
calculator stale-result invalidation + rough-estimate framing
(professional validation still pending — Partial, not claimed), docs
synchronised (WH numbering unified to Bro's original IDs), hero/gutter/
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

### v4.0 external-review consolidation (2026-12-17)

External review #2 scored v3.3 7.6/10 (qualitative). v4.0 fixes every
code-fixable item; disposition in
docs/reviews/2026-12-17-external-review-2.md. Evidence: 68/68 tests,
validator green with new guards (no Pexels host, no listing-analysis
copy), built HTML 77.74 kB (gzip 14.94), CSS 37.47 kB (gzip 8.55),
JS 19.94 kB (gzip 7.06), self-hosted images 731 KB total.
Sections 15 → 11, DOM ≈922 → ≈646 nodes. Page-height/Lighthouse
re-measurement pending parent live verification — not claimed here.
Screenshots predate v4 and must be recaptured after deploy.
