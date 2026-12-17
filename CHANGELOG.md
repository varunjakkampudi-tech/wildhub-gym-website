# Changelog

All notable changes to the WILDHUB Gym website. Format follows
[Keep a Changelog](https://keepachangelog.com); versions follow SemVer.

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
