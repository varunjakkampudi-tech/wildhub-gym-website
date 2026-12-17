# Changelog

All notable changes to the WILDHUB Gym website. Format follows
[Keep a Changelog](https://keepachangelog.com); versions follow SemVer.

## [3.2.0] — 2026-12-17

Bro re-review of v3.1 (8.7/10, conditional approval): WH-11..WH-17
refinement. Full disposition in docs/PRODUCTION_CHECKLIST.md §13.

### Fixed

- WH-11 gallery caption: battle-ropes photo was captioned "deadlift";
  caption/alt/aria/lightbox corrected, all nine stock photos audited
  against actual content, ambiguous captions genericised.
- WH-12 floating WhatsApp removed entirely (desktop card overlap);
  header Enquire + mobile sticky bar cover contact.
- WH-13 calculator: any input edit invalidates shown results and the
  WhatsApp share link until recalculated (unit-tested fingerprint).
- WH-14 calculator reframed as rough estimates from standard formulas,
  not personalised/medical advice; professional validation still
  pending (Partial, not claimed).
- WH-15 docs synchronised; WH numbering unified to Bro's original IDs.
- WH-16/17 design refinement: hero athlete right + left gradient, hero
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

Bro (ChatGPT) P0/P1 hardening. Each claim validated in code first;
WH-02 (hamburger missing) was invalid — full disposition in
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
  (Pexels 4164507, illustrative), Start Your Journey / Book a Visit CTAs,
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

Premium v2 upgrade after an independent review rated v1 at 78/100
(authenticity of content identified as the biggest weakness).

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
- Trainer-guidance section based on review evidence (no invented profiles).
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
