# Changelog

All notable changes to the WILDHUB Gym website. Format follows
[Keep a Changelog](https://keepachangelog.com); versions follow SemVer.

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
