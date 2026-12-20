# Changelog

All notable changes to the WILDHUB Gym website. Format follows
[Keep a Changelog](https://keepachangelog.com); versions follow SemVer.

## [Unreleased]

- Image filenames use neutral descriptive names, and the canonical
  live site URL is https://wildhubgym.in/ across canonical, Open
  Graph, structured data, sitemap and robots.

## [6.8.1] — 2026-12-19

- Documentation currency: QUALITY.md and PRODUCTION_CHECKLIST.md
  brought current through v6.8 (health monitoring, UI audit, mobile
  hero) with 2026-12-19 evidence; audit screenshot README now states
  honestly that the audit JPGs are local-only and lists them.

## [6.8.0] — 2026-12-19

- Free uptime monitoring: scheduled GitHub health-check workflow
  plus `scripts/health-check.mjs` (homepage, sitemap, robots) and
  docs/MONITORING.md with optional UptimeRobot free setup.
- Safari/Firefox compatibility: `-webkit-backdrop-filter` prefixes
  and `100vh` fallbacks before `100svh`; audit and manual protocol
  recorded in docs/MONITORING.md.
- Client sign-off pack now asks the owner to confirm the published
  review names and paraphrased summaries.

## [6.7.0] — 2026-12-19

- Mobile/tablet hero restyled to the selected dark, energetic
  direction: athlete clearly visible, lime diagonal accent, glowing
  primary CTA and glass rating strip, with headline contrast kept.
  Desktop keeps the same theme, icons and fonts. Responsive
  breakpoint audit (320–1440px, tablet evidence in
  docs/screenshots/audit/): zero horizontal overflow, no clipped
  text, navigation and sticky action bar correct at every width.

## [6.6.0] — 2026-12-19

- Full UI audit across desktop and mobile viewports (evidence in
  docs/screenshots/audit/): membership price block alignment fixed
  (label, price and negotiable badge stack cleanly) and mobile hero
  reserved height tightened so price, rating and status clear the
  sticky action bar in the first viewport.

## [6.5.0] — 2026-12-18

- Client sign-off pack (docs/CLIENT_SIGNOFF.md), domain migration
  plan for wildhubgym.in (docs/DOMAIN_MIGRATION.md, purchase only
  after approval), and physical-device verification protocol
  (docs/DEVICE_VERIFICATION.md). Internal preparation complete;
  remaining gates are external (client approval, real hardware,
  sitemap processing) and stay named as pending.

- Automated accessibility gate (`npm run test:a11y`): axe-core WCAG
  A/AA tags, manual label/alt/target/contrast checks, keyboard walk
  with visible-focus verification, 200%/400% zoom-equivalent reflow.
  Fixes from its findings: brand label-in-name, review avatar
  contrast, aria-labels on generic elements, focus clearance above
  the mobile action bar, forced-colors support.
- End-to-end scenario gate (`npm run test:e2e`): all enquiry
  handoffs intercepted and verified, blocked-popup fallback link
  (new), privacy/map click-to-load, offline/slow-network/failed-asset
  behaviour, forced-colors and reduced-motion emulation.
- Lighthouse CI floors raised to ≥95 in every category (SEO 100) on
  mobile and desktop.
- Readiness documentation corrected: 97% with remaining manual
  gates named (physical devices, screen-reader speech,
  Safari/Firefox, sitemap processing, final approval); items
  previously marked done without matching evidence are pending.

## [6.4.0] — 2026-12-18

- Production copy refined throughout: gallery, training, membership
  and trainer visuals are described generically by training zone and
  equipment, with original gym photographs linked on Google Maps.
- Validator now scans every text file in `public/` and `dist/` (plus
  the source `index.html`) as a production-copy guard.
- Release notes and documentation wording tidied; facts unchanged.

## [6.3.0] — 2026-12-18

- Production copy refined across the webpage (hero, training, gallery
  introduction/captions/alt/aria, membership/trainer, footer).
- Validator production-copy guard added for built HTML.

## [6.2.0] — 2026-12-17

Live v6.1.0 (commit `189cc67`, all four workflows green): all three
visual items closed, **no release-blocking defect** in tested flows.

### Changed

- Hero CTA "Get Membership Fees" and membership-panel CTA "Get
  Latest Fees" both now read **"Ask About Plans on WhatsApp"** — the
  ₹2,000/month fee is already displayed, so the next action is asking
  about plans. WhatsApp messages and pricing unchanged.

### Docs

- Pricing correction verified: **₹2,000/month is the only
  advertised numerical membership price** (visible copy, URL-decoded
  WhatsApp links and structured data `2000`/`INR`); quarterly, annual,
  student and personal training are enquiry options only.
- Search Console verification file, `robots.txt` and `sitemap.xml`
  confirmed HTTP 200; sitemap **processing** follow-up
  remains (initial "Couldn't fetch" — submission and successful
  processing are separate milestones).
- Remaining before sign-off: real-device pass (iOS Safari + Android
  Chrome WhatsApp handoff, sticky bar, gallery swipe), sitemap
  processing confirmation, final client approval + social links,
  custom domain deferred.

## [6.1.0] — 2026-12-17

v6.1.0 polish (live v6.0.0 commit `292e77d`: all six developer
items open at v5 closed, no new release-blocking defect).

### Changed

- Desktop hero athlete brightened on the right side (brightness
  0.9 → 0.98, right overlay lightened); left shade unchanged so
  headline/body contrast is preserved. Mobile unchanged.
- Gallery introduction: single introduction + one Google Maps link.
- Membership chips shortened (Monthly · ₹2,000 / Quarterly / Annual /
  Student / Personal Training); "negotiable — ask on WhatsApp" remains
  in the surrounding copy and WhatsApp messages.

### Docs

- Google Search Console **VERIFIED 2026-12-17** via owner Gmail
  (HTML-file method); sitemap submitted (initial "Couldn't fetch"
  pending Google's first read).
- Google rating 5.0/43 re-verified on Google Maps 2026-12-17.
- v6.1.0 verification recorded (docs/V5_VERIFICATION.md,
  PRODUCTION_CHECKLIST §18). Remaining: custom domain later, client
  social, final client approval, real-device pass.

## [6.0.0] — 2026-12-17

Owner decisions recorded 2026-12-17 (docs/OWNER_REQUIREMENTS.md) published;
docs, repo organisation and SEO files completed. Remaining items are
owner/client steps only: final client approval, Google Search Console
verification via the owner Gmail (parent browser step pending), custom
domain later/skipped, client-handled YouTube/Instagram, optional real
photography.

### Added

- Membership price published: **₹2,000/month, negotiable**
  (owner-provided). Standard amenities and certified trainer guidance
  approved and described; trial enquiry path added with **no free-trial
  promise** (availability/terms confirmed by the gym on WhatsApp).
- Repo organisation: `.github/CODEOWNERS`, issue templates completed
  (bug, content update, feature request) plus
  `.github/ISSUE_TEMPLATE/config.yml` with blank issues disabled and
  contact links, expanded PR template, Dependabot for npm (weekly,
  grouped minor/patch) and GitHub Actions (monthly). No
  `.github/FUNDING.yml` — client business site, no approved
  donation/sponsorship channel (rationale in README).
- SEO files completed: `public/sitemap.xml` (lastmod 2026-12-17),
  `public/robots.txt` (allow all + sitemap URL),
  `public/manifest.webmanifest` (name/short name/description incl.
  ₹2,000/month negotiable, `en-IN`, categories, existing favicon icon),
  `public/humans.txt` refreshed (no personal name).
- Google Search Console procedure prepared in docs/RUNBOOK.md
  (URL-prefix property, HTML-file/meta verification via owner Gmail,
  sitemap submission, verification slot) — pending the parent browser
  step; no verification token committed.

### Changed

- Workflows moved to current Node 24 action majors (checkout v7,
  setup-node v7, upload-artifact v7, configure-pages v6,
  upload-pages-artifact v5, deploy-pages v5, setup-chrome v2), minimal
  per-job permissions (deploy: Pages + OIDC only), concurrency kept,
  job timeouts added.
- Docs synchronised to the owner decisions and v6 evidence (81 unit
  tests, dated v5 geometry/Lighthouse numbers, Lighthouse 100 target):
  OWNER_REQUIREMENTS, PRODUCTION_CHECKLIST (§17 v6, all tracked items Done
  except domain-later / social-client / Search Console pending / final
  approval), V5_VERIFICATION follow-up, QUALITY, RUNBOOK, CONTENT_GUIDE,
  ASSETS, PERFORMANCE_BUDGET, README.
- Decisions closed as not required for v6: full Telugu interface
  (Telugu WhatsApp enquiry link retained), developer-created
  YouTube/Instagram accounts (client handles social), custom domain
  (later/skipped).

## [5.1.0] — 2026-12-17

v5 verification follow-up (30 closed / 6 open /
13 owner-blocked on commit 535558a; docs/V5_VERIFICATION.md).
All six open items closed; owner-blocked business facts remain
owner-blocked — none fabricated.

### Added

- Screenshot pixel-regression gate `scripts/check-screenshots.mjs`
  (`npm run test:screenshots`): 7 committed baselines in
  `tests/screenshots/` (320/390/768/1440 hero, membership, gallery)
  diffed with pixelmatch at 0.5% tolerance; fixed clock +
  reduced-motion determinism (CSP blocks injected styles); diff
  artifact uploaded on failure. Verified locally: 0.000% twice,
  intentional perturbation fails.
- Responsive screenshot capture gate `scripts/capture-screenshots.mjs`
  (`npm run screenshots:capture`): CDP captures at
  320/360/375/390/430/768/1024/1440px, fails on horizontal overflow,
  missing landmarks/hero, or blank captures; Visual workflow uploads
  the PNGs as a 30-day artifact.
- Training-zone visual set (strength/functional/muscle/conditioning/
  beginner/trainer, 600/1200 WebP variants) replacing all stock
  photography in training cards, trainer section and gallery, with
  one shared CSS grade throughout.
- `docs/V5_VERIFICATION.md`: outcome, pipeline evidence, and the
  items 01..49 ↔ repo v5 items 01..49 mapping.

### Changed

- Production checklist §15/§16 pending-verification rows closed with
  the 2026-12-17 verification evidence; README status lines updated.
- Docs screenshots recaptured (desktop/tablet/mobile/mobile-small).
- Short-height hero tightening so sticky bar clears hero content at
  360×640/375×667 (geometry gate now measures overlap, rating and
  form labels too); desktop hero athlete brightened slightly;
  Gallery copy contrast raised.

## [5.0.0] — 2026-12-17

v5 refinement. Full disposition of v5 items 01..49:
docs/PRODUCTION_CHECKLIST.md §15. Visual items implemented in
parallel workstreams; verification (geometry run, screenshot recapture,
PageSpeed re-measure) pending on the merged build.

### Changed

- Hero: mobile headline lines sized 12.7vw (nowrap) so the longest
  line fits a 320px viewport; hero training-zone visuals with separate
  desktop (1600w) and mobile (480w) variants.
- Membership presented as one panel/grid of enquiry options — still
  no implied plans or prices (owner-blocked, validator-enforced).
- Meta description shortened from 237 chars (was truncating in
  search results); validator caps it at 185 with place facts retained.
- Interior/membership training-zone visuals — they do not show the
  real gym (original gym photographs remain linked via Google Maps).

### Added

- Geometry regression test `scripts/check-text-fit.mjs`
  (`npm run test:geometry`): zero-dependency CDP client measuring
  rendered `.hero-line`/`.hero-eyebrow` glyph rects and horizontal
  overflow at 320/360/375/390/412/430px in headless Chrome; exit 2
  with a clear message when no Chrome binary is found.
- `.github/workflows/visual.yml`: build + browser-actions/setup-chrome
  - geometry gate on push/PR.
- Validator v5 guards: 12.7vw hero rule in built CSS, production-copy guard, meta-description cap, membership panel/grid class, image
  budgets (hero-mobile-480 <150KB, hero-desktop-1600 <250KB,
  `*-600` thumbs <60KB, absence fails), and zero `*-master*` files
  anywhere in `dist/` (masters are source-only, outside `public/`).
- Docs: DESIGN_SYSTEM.md, IMAGE_GUIDELINES.md, OWNER_REQUIREMENTS.md,
  PERFORMANCE_BUDGET.md; ASSETS.md visual inventory; checklist §15.

## [4.0.0] — 2026-12-17

v4 consolidation. Full disposition:
docs/PRODUCTION_CHECKLIST.md §14.

### Changed

- Page consolidated 15 → 11 sections: feature strip + About merged
  into one Why section; hours + location combined; booking + enquiry
  merged into one form (visit interest reveals date/slot, same
  Sunday/elapsed IST validation, pure logic + tests in
  `src/lib/combinedForm.ts`); calculators collapsed into a
  closed-by-default Fitness Tools disclosure; membership cards/table
  replaced by one panel + enquiry chips; final-CTA duplication
  removed; training 8 → 6 image-led cards, gallery 8 → 6.
  Built HTML 117.4 → 77.7 kB, DOM ≈922 → ≈646 nodes.
- Hero: "Get Membership Fees" primary CTA, shorter subcopy, glow
  halved, stronger left gradient, separate mobile crop, tidy
  rating/Open-Now meta. Navbar: rating block removed, scrollspy
  active indicator, larger logo.
- Direct gym voice copy; reviews "What our members say" with
  paraphrase labelling. Validator blocks listing-analysis phrases.
- Palette tokens #080808/#101010/#161616/#CCFF00/#F5F5F5/#B5B5B5/
  #292929, lime ~5% accent discipline, spacing tokens
  (--section-space/--card-gap/--page-padding), type scale refined.
- SEO title/description updated; HealthClub + ExerciseGym schema.
- Telugu WhatsApp enquiry link (contact + footer); full toggle
  deferred pending native review.

### Added

- Self-hosted photography: 9 verified Pexels photos optimised to 20
  responsive WebP variants in `public/images/` (731 KB total).
  CSP `img-src 'self' data:`; privacy notice updated — no Pexels
  cookie. Visuals are described generically until the owner supplies
  original gym photography.

## [3.3.0] — 2026-12-17

Mobile Lighthouse CLS fix + 320px overflow + hero meta.

### Fixed

- Mobile LHCI CLS 0.2607 / Performance 0.74: root cause was the late
  Google Fonts swap — fallback sans wrapped the hero headline to
  3 lines, Anton to 2, shrinking the hero ~54px and shifting hero
  media + feature strip. Fonts are now self-hosted latin subsets
  (`src/assets/fonts/`, OFL) with metric-matched local fallbacks,
  nowrap headline lines, and reserved hero sub/rating/meta heights.
  Verified with 900ms-delayed fonts: CLS 0.0042 (412px), 0.0074
  (320px); local LHCI mobile Performance 0.94, CLS 0.0042.
- Reserved heights for hidden-until-JS forms (form slots) and the
  review-carousel controls so JS reveals cannot shift content.
- 320px horizontal overflow (330px page): split/grid tracks now
  `minmax(0,1fr)` with `min-width:0` items; hours table fixed
  layout with wrapping cells; summary rows wrap.
- Mobile hero meta: 2-row grid (status, then call + directions),
  separator dots hidden when stacked, sticky-bar + safe-area
  clearance for hero/body bottom.
- Hero image preloaded (`imagesrcset` matching the `<img>`),
  reserved media layer keeps a tonal placeholder while loading.
- LHCI serves dist via `scripts/serve-dist.mjs` (gzip, GitHub Pages
  parity) instead of uncompressed python http.server. Thresholds
  unchanged. CSP tightened: `font-src 'self'`, no Google Fonts.

## [3.2.0] — 2026-12-17

v3.2 refinement of v3.1: items 11..17. Full disposition in docs/PRODUCTION_CHECKLIST.md §13.

### Fixed

- item 11 gallery caption: battle-ropes photo was captioned "deadlift";
  caption/alt/aria/lightbox corrected, all nine visuals checked
  against actual content, ambiguous captions genericised.
- item 12 floating WhatsApp removed entirely (desktop card overlap);
  header Enquire + mobile sticky bar cover contact.
- item 13 calculator: any input edit invalidates shown results and the
  WhatsApp share link until recalculated (unit-tested fingerprint).
- item 14 calculator reframed as rough estimates from standard formulas,
  not personalised/medical advice; professional validation still
  pending (Partial, not claimed).
- Item 15 docs synchronised; item numbering unified.
- item 16/17 design refinement: hero athlete right + left gradient, hero
  height leaves feature strip in first desktop viewport, supporting
  slogan removed, fluid gutters, 1320px container, section headings
  30–56px, training grid balanced 4×2, membership/FAQ density trimmed,
  rating repetition reduced to header/hero/reviews.

### Added

- Mobile Lighthouse CI gate (.lighthouserc.mobile.json, Perf ≥0.90,
  A11y ≥0.95, SEO 1.0) + workflow job (parent web-uploads workflow).
- Validator guards: no deadlift caption, no floating WhatsApp, no
  repeated five-star claim. 58 unit tests. Dead CSS/JS pruned
  (marquee/video/floating/hero-ghost remnants).

## [3.1.0] — 2026-12-17

P0/P1 hardening. Each item validated in code first;
item 02 (hamburger missing) was invalid — full disposition in
docs/PRODUCTION_CHECKLIST.md §12.

### Fixed

- Calculator safety: adults 18–100 only (validation, label, help text,
  disclaimer); results never auto-shared — exact WhatsApp message
  previewed, sent only on explicit tap.
- No-JS form privacy: enquiry/visit/calculator forms ship hidden and are
  revealed by JS, so they can never native-GET submit personal data;
  `<noscript>` WhatsApp/call fallback for each.
- Book-a-visit: today's elapsed slots rejected (IST), slot options
  filtered per date (Sunday morning-only in the selector too).
- Membership authenticity: cards/comparison reframed as enquiry
  questions; no implied confirmed plans, benefits or flexibility.
- Privacy accuracy: "no cookies" claim replaced with a truthful notice
  (no first-party cookies/analytics; Pexels/fonts/Map may set cookies);
  Google Map is now click-to-load.
- Structured data: `aggregateRating` removed (self-serving markup);
  visible 5.0/43 rating unchanged; FAQ schema kept accurate.
- Motion: infinite pulse/sweep/Ken Burns, card tilt and parallax
  removed; reveal is transform-only so content is never blank.
- Floating WhatsApp: smaller, appears only after the hero, not
  focusable while hidden.
- "Trainers" renamed "Training Guidance" until real profiles exist.
- About image deduped to a non-gallery stock ID; compact hours summary
  with today highlight and full table in `<details>`.
- Hero top padding trimmed so CTAs stay visible at 1280×720.

### Added

- docs/ASSETS.md (asset/licence inventory), docs/RUNBOOK.md
  (deploy/rollback/fact-update procedures).
- Validator guards: no aggregateRating, no inaccurate cookie claim, no
  auto-embedded map, forms hidden-until-JS, calculator 18+.
- CI Lighthouse thresholds raised: Performance ≥0.95, SEO 1.0
  (Best Practices ≥0.75 documented platform limit). 55 unit tests.

## [3.0.0] — 2026-12-17

Reference-design redesign: header, hero and feature strip rebuilt to match
the approved premium reference composition, then elevated with live data.

### Changed

- Header: solid black bar, claw-W + WILDHUB/FITNESS CLUB lockup, centre nav
  (Training dropdown with Zones/Trainers/Calculators/Book a Visit, Gallery,
  Membership, About, Contact), live Open Now/Closed pill, Google rating
  block (verified 5.0 from 43 reviews — the reference mockup's 4.8 is wrong
  and validator-blocked), volt "Enquire on WhatsApp" pill.
- Hero: letterspaced eyebrow + volt rule, italic condensed headline
  (Anton + skew, no extra font download), battle-ropes hero photo
  (training-zone visual), Start Your Journey / Book a Visit CTAs,
  Google rating row + "Loved by our members", live status/call/directions
  meta line. Removed badge pills, stats row, trust bar and marquee clutter.
- Feature strip: Strength Training / Fitness Support / Guided Training /
  Goal Focused with volt line icons and dividers (4→2→1 responsive).
- Buttons squared to reference radius; section headings uppercase;
  container widened; header height aligned to reference proportions.
- openNow gains `shortLabel` ("Open Now"/"Closed") for the header pill,
  with unit test (52 tests total).

### Added

- docs/PRODUCTION_CHECKLIST.md — CareerScope-style checklist with status,
  acceptance criteria and evidence per item; linked from README/QUALITY.

## [2.0.0] — 2026-12-17

Premium v2 upgrade (content authenticity identified as the biggest
weakness).

### Added

- Brand identity: custom claw-W SVG logo mark (nav, footer, favicon),
  WILDHUB / Fitness Club · Chinnamiram lockup, palette aligned to
  `#0A0A0A` / `#181818` / `#C6FF00` / `#F5F5F5` with computed AA contrast.
- Cinematic hero: conditional Pexels video (wide screens, no reduced-motion,
  no data-saver), Ken Burns image motion, light sweep, ghost type,
  "Strength · Discipline · Transformation" kicker, trust bar.
- Interactive training goal filters (All/Strength/Muscle/Fat loss/Beginner),
  8 training cards with focus areas and per-card trainer WhatsApp CTAs.
- Gallery with accessible `<dialog>` lightbox (Esc/arrows, focus return,
  counter) and a prominent real-photos-on-Google-Maps CTA.
- Trainer-guidance section based on member-feedback themes (no invented profiles).
- Review carousel (scroll-snap + buttons) with rating summary.
- Membership comparison table (no invented prices; fees on WhatsApp).
- BMI + daily-calorie calculators (Mifflin–St Jeor) with WhatsApp handoff.
- Book-a-visit form validating date/slot against verified opening hours
  (Sunday morning-only) → WhatsApp confirmation request.
- JSON-LD `@graph`: HealthClub (geo, rating, hours, sameAs) + FAQPage.
- Owner-content config slots (photos, pricing, trainers, transformations,
  Instagram, trial) — typed, empty, UI hides sections until populated.
- docs/QUALITY.md scorecard + production-readiness checklist.
- 25 new unit tests (calculators, booking, filters, config guards): 51 total.

### Changed

- Images served as WebP via Pexels CDN params with responsive srcsets.
- Validator extended: new sections, FAQ schema, authenticity guards
  (no invented trial/discount/guarantee/Instagram claims).
- Motion system: button shine, card tilt (fine pointers), marquee pause,
  section line-grow — all `prefers-reduced-motion` safe.

## [1.0.0] — 2026-12-17

- Initial launch: premium dark animated site, live open-now status,
  reviews, timings, map, FAQ, enquiry-to-WhatsApp form, floating WhatsApp
  button, 26 unit tests, CI + GitHub Pages deploy, PNG social preview card.
