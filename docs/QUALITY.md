# Quality Scorecard & Production-Readiness Checklist

Honest scoring, split into what engineering controls vs what only the gym
owner can supply. Nothing here is marked verified without evidence; targets
stay labelled as targets until measured on the deployed site.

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
(typecheck, lint, format, 51 unit tests, build, content validator) plus CI.

| Item                                         | v2 status                       |
| -------------------------------------------- | ------------------------------- |
| Brand identity (logo, palette, typography)   | Done                            |
| Cinematic hero (conditional video + motion)  | Done                            |
| Interactive training filters                 | Done                            |
| Gallery + accessible lightbox                | Done                            |
| Trainer-guidance section (evidence-based)    | Done                            |
| Review carousel + rating summary             | Done                            |
| Membership comparison (no invented prices)   | Done                            |
| BMI + calorie calculators                    | Done, unit-tested               |
| Book-a-visit (hours-aware validation)        | Done, unit-tested               |
| Live open/closed indicator (IST)             | Done (v1)                       |
| Mobile sticky Call/WhatsApp/Directions bar   | Done (v1)                       |
| Reduced-motion support                       | Done                            |
| SEO: meta/OG/Twitter PNG, canonical, sitemap | Done                            |
| Schema: HealthClub + FAQPage JSON-LD         | Done, validator-checked         |
| Accessibility (WCAG 2.2 AA minded)           | Built-in; audit on live pending |
| Performance budget (JS < 15 kB gzip, WebP)   | Met locally; Lighthouse pending |
| Security: CSP, no trackers, no stored PII    | Done                            |
| CI/CD: quality gate + Pages deploy           | Done (v1)                       |

**Technical completion: ~95%** — the remaining 5% is measurement on the live
site (Lighthouse, real-device checks, screenshots), which the maintainer runs
after deploy. Targets, not claims: Lighthouse performance 95+,
accessibility 100, best practices 100, SEO 100; zero console errors;
Core Web Vitals passing.

### Business-content authenticity — owner-dependent

These cannot be engineered. The site is deliberately honest about each gap
(labelled stock, "fees on WhatsApp", no invented profiles) and the config
slots in `src/config/gym.ts` render the real sections the moment content is
supplied (see CONTENT_GUIDE.md).

| Missing owner input                        | Effect on site today                         |
| ------------------------------------------ | -------------------------------------------- |
| Real gym photos (floor, equipment, team)   | Illustrative stock, clearly labelled         |
| Membership prices + plan benefits          | Enquiry cards + comparison, fees on WhatsApp |
| Trainer names, photos, qualifications      | Review-evidenced guidance section only       |
| Member transformations (with consent)      | Section hidden                               |
| Instagram / social handles                 | No social links rendered                     |
| Trial/visit offer terms (if any)           | Book-a-visit request, no trial claim         |
| Custom domain                              | GitHub Pages subdomain                       |
| Verbatim review permissions / testimonials | Paraphrased Google reviews, linked to source |

**Authenticity completion: ~60%** (verified facts, rating, hours, location
are real; imagery, pricing and people are pending owner input). This is the
ceiling on any overall score until the owner supplies content — a "100/100"
claim before that would be fabrication.

## Production-readiness checklist

### Verified locally (evidence: `npm run check`)

- [x] TypeScript strict typecheck
- [x] ESLint + Prettier
- [x] 51 unit tests (open-now, WhatsApp, validation, calculators, booking,
      training filter, config/authenticity guards)
- [x] Production build; JS bundle within budget
- [x] Content validator: verified facts present, no invented prices/offers,
      JSON-LD parses (HealthClub + FAQPage), assets exist
- [x] Forms validate with inline, screen-reader-associated errors
- [x] Sunday booking restricted to morning slots (unit-tested)
- [x] Calculator boundaries + BMR floor for fat-loss targets (unit-tested)

### To verify on the live site after deploy (maintainer)

- [ ] Lighthouse (mobile + desktop): performance / accessibility /
      best practices / SEO against the targets above
- [ ] Real-device pass: iOS Safari + Android Chrome, 320 px reflow, zoom 200%
- [ ] Keyboard-only journey: nav → filters → gallery lightbox → forms
- [ ] WhatsApp deep links open with correct prefilled text on a phone
- [ ] Hero video loads only on eligible devices; poster fallback otherwise
- [ ] Social preview renders the PNG card (WhatsApp share test)
- [ ] Screenshots captured to `docs/screenshots/` and linked from README
- [ ] Broken-link sweep (Maps, wa.me, tel:, anchors)

### Browser compatibility

Modern evergreen browsers (Chrome, Edge, Firefox, Safari current/previous).
Graceful degradation: no-JS keeps full content and links; no `<dialog>`
support leaves gallery images visible without lightbox; no IntersectionObserver
keeps content visible; reduced-motion disables animation and hero video;
data-saver / slow connections skip the hero video.

### Owner dependencies (blockers for authenticity, not for launch)

1. Real photography set (see CONTENT_GUIDE.md shot list)
2. Confirmed price list + plan benefits + any student/trial terms
3. Trainer profiles with qualifications and photos
4. Transformation stories with written member consent
5. Instagram handle, custom domain decision
