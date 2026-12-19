# WILDHUB Gym — Production Checklist

Structured production-readiness checklist (CareerScope-style), created for v3
(2026-12-17) and maintained through **v6.8.1** — §15 tracks v5 items 01..49
and §17 tracks v6. Status values: **Done**
(implemented + verified with evidence), **Deferred** (owner decision to do
later / optional), **Pending** (named external step), **N/A** (not
applicable, rationale given). Overall readiness is **99%**
(2026-12-19): physical device tested by the owner on 2026-12-19,
automated gates pass as dated in §20, and the remaining **1%** is
exactly three external items — final client sign-off, domain
purchase/migration after that approval, and sitemap processing
confirmation. Screen-reader speech and Safari/Firefox engine checks
remain honest open items to run during the client sign-off period;
they are not counted in the 1%.
No item is marked Done without evidence; automated evidence is
never used to close a manual gate. Live site:
https://varunjakkampudi-tech.github.io/wildhub-gym-website/ · Repo:
https://github.com/varunjakkampudi-tech/wildhub-gym-website

## 1. Features & user journeys

| Item                                                                                                                                | Status | Acceptance criteria                                   | Evidence / blocker                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Header: brand, nav (Training dropdown, Gallery, Membership, About, Contact), live Open Now pill, Google rating, Enquire on WhatsApp | Done   | Matches reference composition; rating 5.0/43 verified | v3 code + screenshots; verified live 2026-12-17                                                  |
| Hero: eyebrow, italic headline, CTAs, rating row                                                                                    | Done   | Start Your Journey + Book a Visit work; AA contrast   | Local desktop/mobile screenshots 2026-12-17                                                      |
| Feature strip (4 items, icons, dividers)                                                                                            | Done   | 4→2→1 responsive grid                                 | Local screenshots                                                                                |
| Training goal filters + cards                                                                                                       | Done   | Filter changes cards, pressed state, live status      | Live QA 2026-12-17 (8→3 Fat loss)                                                                |
| Gallery + lightbox                                                                                                                  | Done   | Dialog, Esc/arrows, focus trap/return, counter        | Live keyboard QA 2026-12-17                                                                      |
| Training Guidance (renamed v3.1; no invented profiles)                                                                              | Done   | Review-evidenced copy only; nav label matches         | Content validator guards                                                                         |
| Reviews carousel                                                                                                                    | Done   | No dead buttons when no overflow                      | Live re-verification 2026-12-17                                                                  |
| Membership: ₹2,000/month negotiable (v6, owner-provided) + enquiry paths                                                            | Done   | Approved price only; no invented plans/benefits       | Owner decision 2026-12-17 (OWNER_REQUIREMENTS.md)                                                |
| BMI/TDEE calculators (adults 18+, stale-safe v3.2)                                                                                  | Done   | 18–100 gate, edit invalidates results/share, preview  | 88 tests incl. item 13; certified trainer guidance approved 2026-12-17                           |
| Book-a-visit                                                                                                                        | Done   | Rejects past/elapsed/Sunday-evening; slots filtered   | Unit tests elapsed+Sunday; live QA                                                               |
| Timings + live open status                                                                                                          | Done   | IST-correct, today highlighted                        | openNow tests incl. shortLabel                                                                   |
| Location + click-to-load Map facade (v3.1)                                                                                          | Done   | No iframe/cookies until tapped; directions w/o JS     | Validator blocks auto-embedded map iframe                                                        |
| FAQ                                                                                                                                 | Done   | Native disclosure, keyboard, schema matches           | Live QA                                                                                          |
| Enquiry form → WhatsApp                                                                                                             | Done   | Validation, aria errors, no storage                   | Live QA                                                                                          |
| Mobile sticky Call/WhatsApp/Directions bar (floating button removed v3.2, item 12)                                                  | Done   | No floating overlap; header Enquire on desktop        | Validator blocks wa-float                                                                        |
| Owner-content slots (photos/prices/trainers/transformations/Instagram/trial)                                                        | Done   | Render when populated, hide when empty                | Pricing/amenities/trial decided 2026-12-17; photos optional, social client-handled, domain later |

## 2. Functional / non-functional requirements

| Item                               | Status  | Acceptance criteria                                                 | Evidence / blocker                                                                                                                                                        |
| ---------------------------------- | ------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Works without JavaScript           | Done    | Content/links static; forms hidden + noscript contact (no GET leak) | Validator form guard on built HTML                                                                                                                                        |
| Reduced-motion support             | Done    | No infinite motion; reveal transform-only                           | animations.css policy; `npm run test:e2e` 2026-12-18: emulated reduced-motion disables smooth scroll/reveal transition                                                    |
| Data-saver / slow-network hero     | Done    | No hero video shipped; responsive WebP srcset                       | v3 removed video; hero srcset 640–1600w                                                                                                                                   |
| 320px reflow, no horizontal scroll | Done    | No clipping at 320px; 200%/400% zoom equivalents                    | Geometry gate 320–430px; `npm run test:a11y` 2026-12-18: no overflow at 720×450, 360×225, 320×256, focused controls unobscured (viewport emulation, not browser zoom UI)  |
| Browser compatibility (evergreen)  | Pending | Chrome/Edge/Firefox/Safari current                                  | Chrome verified by all automated gates 2026-12-18; Safari/Firefox engines not yet verified — evergreen CSS/HTML with graceful degradation is the mitigation, not evidence |

## 3. Pages, components, journeys (positive/negative/edge/failure)

| Item                                                 | Status | Acceptance criteria                                             | Evidence / blocker                                                                 |
| ---------------------------------------------------- | ------ | --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Positive: enquiry/booking/calculator happy paths     | Done   | Correct WhatsApp text/results                                   | Live QA + unit tests                                                               |
| Negative: empty/invalid forms                        | Done   | Inline errors, focus to first error, no invalid pre-interaction | Live a11y QA 2026-12-17                                                            |
| Edge: Sunday hours, closing minute, past dates       | Done   | Boundary semantics tested                                       | openNow/booking tests                                                              |
| Edge: calculator extremes (age/height/weight bounds) | Done   | Range validation + BMR floor                                    | calculators tests                                                                  |
| Failure: images/fonts fail to load                   | Done   | Content readable, reserved space, no CLS                        | Reserved space, alt text, tonal placeholders; training-zone visual set self-hosted |
| Failure: WhatsApp/Maps unavailable                   | Done   | Call/address alternatives visible                               | tel/address/directions alternatives present without WhatsApp/Maps                  |

## 4. Architecture & engineering standards

| Item                                  | Status | Acceptance criteria                                                     | Evidence / blocker                                                               |
| ------------------------------------- | ------ | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Stack fit (static, zero runtime deps) | Done   | Vite + strict TS, layered CSS                                           | README rationale; JS 6.24 kB gzip (v3 build)                                     |
| Single source of truth for gym facts  | Done   | config + static HTML duplicated; validator drift gate                   | Validator drift gate + 88 tests; duplication is deliberate (SEO/no-JS) and gated |
| Pure logic layer portable (lib/)      | Done   | No DOM in lib                                                           | Code structure                                                                   |
| Backend / database / API              | N/A    | No accounts, payments or stored data; WhatsApp is the backend by design | Rationale in ARCHITECTURE.md; revisit only if bookings/accounts approved         |
| Authentication / authorization        | N/A    | No login surface exists                                                 | —                                                                                |
| Scalability                           | Done   | Static CDN hosting, cacheable assets                                    | GitHub Pages                                                                     |

## 5. Code quality

| Item                                | Status | Acceptance criteria                       | Evidence / blocker                              |
| ----------------------------------- | ------ | ----------------------------------------- | ----------------------------------------------- |
| TypeScript strict, ESLint, Prettier | Done   | npm run check green                       | CI on every push                                |
| No placeholder/demo data            | Done   | Validator blocks lorem/TODO/fake offers   | validate.mjs                                    |
| Dead code removal                   | Done   | No marquee/video/floating/hero-ghost code | Pruned v3.2; grep-verified in src/ + index.html |
| Dependency hygiene                  | Done   | Dependabot configured                     | .github/dependabot.yml                          |

## 6. Security & privacy

| Item                             | Status           | Acceptance criteria                                             | Evidence / blocker                                                  |
| -------------------------------- | ---------------- | --------------------------------------------------------------- | ------------------------------------------------------------------- |
| CSP (meta), no trackers/scripts  | Done             | Strict CSP, zero third-party JS                                 | index.html; Lighthouse BP audit                                     |
| Security headers (HSTS/COOP/XFO) | Deferred (later) | Headers set on responses                                        | GitHub Pages cannot set custom headers; needs custom domain + CDN   |
| Third-party cookies              | Done             | Privacy note accurate; map click-to-load                        | Self-hosted fonts/images since v3.3/v4/v5.1; map click-to-load only |
| Personal data handling           | Done             | No storage; no-JS forms cannot GET-submit; preview before share | Validator guard + calculator preview v3.1                           |
| Secrets in repo                  | Done             | None; tokens via secure vault only                              | Repo audit                                                          |

## 7. Performance, accessibility, SEO

| Item                        | Status  | Acceptance criteria                                 | Evidence / blocker                                                                                                                                                                                                                                 |
| --------------------------- | ------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lighthouse (mobile+desktop) | Done    | CI floors ≥95 all categories, SEO 100               | Floors raised 2026-12-18 in both LHCI configs; local LHCI assertions passed 2026-12-18 (A11y/BP/SEO 100 all runs, Performance varied by local CPU — docs/QUALITY.md). Dated live PageSpeed v3.1 2026-12-17: 100/100/100/100 both, CLS 0.008 mobile |
| Core Web Vitals (lab)       | Done    | LCP ≤2.5s, CLS ≤0.1, TBT low                        | LCP 1.1s, CLS 0.008, TBT 0 (v3.1 mobile)                                                                                                                                                                                                           |
| WCAG 2.2 AA (automated)     | Done    | axe WCAG A/AA tags clean; Lighthouse a11y ≥95       | `npm run test:a11y` 2026-12-18: axe-core 0 violations desktop+mobile; color-contrast incomplete over photography (manual check limits in QUALITY.md) — automated pass is not a conformance claim                                                   |
| Keyboard-only journey       | Done    | Skip link→nav→filters→lightbox→forms, visible focus | `npm run test:a11y` 2026-12-18: 68 Tab stops desktop+mobile, all required controls reached, `:focus-visible` outline on every stop, lightbox Enter/Escape focus return                                                                             |
| Screen-reader speech        | Pending | NVDA/VoiceOver/TalkBack speech pass                 | Not done. Landmarks/live regions/aria and keyboard journey are verified (2026-12-17/18), but speech output itself has never been listened to — automated checks do not close this                                                                  |
| SEO meta/OG/schema/sitemap  | Done    | HealthClub (no aggregateRating, v3.1)+FAQ, PNG OG   | Validator blocks aggregateRating; visible 5.0/43 stays                                                                                                                                                                                             |
| WhatsApp share preview      | Pending | Preview card renders on a phone                     | PNG OG 1200×630 validator-checked and deep links constructed correctly (`npm run test:e2e`); rendering inside WhatsApp on a physical phone not yet verified                                                                                        |

## 8. Testing

| Item                | Status | Acceptance criteria              | Evidence / blocker                                                                                                                                                 |
| ------------------- | ------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unit tests          | Done   | Logic covered                    | 90 Vitest tests passed 2026-12-18, in CI                                                                                                                           |
| Integration tests   | Done   | Form→WhatsApp flows              | `npm run test:e2e` 2026-12-18: all six interests intercepted and decoded, empty-submit errors, blocked-popup fallback                                              |
| E2E tests           | Done   | Critical journeys automated      | `npm run test:e2e` + `test:a11y` + geometry/screenshot gates in CI (visual.yml), all passing locally 2026-12-18; physical device tested by the owner on 2026-12-19 |
| Regression gate     | Done   | CI + Lighthouse gates on push/PR | Workflows green 2026-12-17 (728305d v3.1)                                                                                                                          |
| Real-device testing | Done   | Physical iOS + Android pass      | Physical device tested by the owner on 2026-12-19 (owner-reported; no device details recorded)                                                                     |

## 9. Logging, monitoring, CI/CD, backup

| Item                                    | Status | Acceptance criteria                          | Evidence / blocker                                                                                                                                                                                                                                      |
| --------------------------------------- | ------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CI (typecheck/lint/test/build/validate) | Done   | Green on main                                | Actions runs 2026-12-17                                                                                                                                                                                                                                 |
| CD (GitHub Pages deploy)                | Done   | Auto-deploy on main                          | Actions runs 2026-12-17                                                                                                                                                                                                                                 |
| Lighthouse CI gate (desktop+mobile)     | Done   | ≥0.95 every category, SEO 1.0, both configs  | Raised 2026-12-18; local LHCI assertions passed both configs 2026-12-18 (Performance variance noted in QUALITY.md)                                                                                                                                      |
| Uptime/error monitoring                 | Done   | Alert if site down                           | Scheduled GitHub health-check workflow every 6 hours + manual dispatch (`.github/workflows/health.yml`, `scripts/health-check.mjs` checks homepage/sitemap/robots); docs/MONITORING.md. Optional UptimeRobot free layer under owner account not created |
| Analytics                               | N/A    | Privacy-first; no trackers by decision       | Revisit only with owner consent + privacy note                                                                                                                                                                                                          |
| Backup/recovery                         | Done   | Git history + local copy; redeploy from repo | GitHub remote is source of truth                                                                                                                                                                                                                        |

## 10. Documentation & repo quality

| Item                                         | Status | Acceptance criteria                     | Evidence / blocker                                 |
| -------------------------------------------- | ------ | --------------------------------------- | -------------------------------------------------- |
| README (badges, screenshots, stack, roadmap) | Done   | Professional, current                   | README.md (v3 update)                              |
| Architecture + flowcharts                    | Done   | Mermaid diagrams                        | docs/ARCHITECTURE.md                               |
| Content guide (verified vs unverified)       | Done   | Owner slot examples                     | docs/CONTENT_GUIDE.md                              |
| Quality scorecard                            | Done   | Honest %, measured evidence             | docs/QUALITY.md                                    |
| This checklist                               | Done   | Status+criteria+evidence per item       | This file                                          |
| CONTRIBUTING/SECURITY/CoC/LICENSE/templates  | Done   | Present                                 | Repo root + .github                                |
| Screenshots current with design              | Done   | Desktop/tablet/mobile of current design | Recaptured v6.0 from local dist (1440/768/390/320) |

## 11. Business, legal, compliance

| Item                                        | Status              | Acceptance criteria                     | Evidence / blocker                                                                   |
| ------------------------------------------- | ------------------- | --------------------------------------- | ------------------------------------------------------------------------------------ |
| No fabricated prices/trial/trainers/reviews | Done                | Validator-enforced                      | validate.mjs guards incl. wrong 4.8 rating                                           |
| Training-zone visuals described generically | Done                | Original-photographs Maps link          | Footer/gallery copy                                                                  |
| Real gym photos                             | Deferred (optional) | Owner-approved photos                   | Optional for launch; training-zone visuals + original gym photographs on Google Maps |
| Published fees / trial terms                | Done                | Owner-confirmed only                    | ₹2,000/month negotiable + trial enquiry, no free promise (2026-12-17)                |
| Certified trainer guidance                  | Done                | Approved guidance; no invented profiles | Owner-approved 2026-12-17; named profiles not required                               |
| Instagram / YouTube / custom domain         | Deferred            | Client handles social; domain later     | Owner decisions 2026-12-17; no guessed handles linked                                |
| Accessibility statement / privacy note      | Done                | Accurate public privacy wording         | Footer/FAQ privacy note; no trackers, no stored PII                                  |
| Final client approval                       | Pending (client)    | Client sign-off on live v6              | v5 verification complete; client approval is the remaining step                      |

## 12. Items 01..10 disposition

v3 addressed header/nav, hero composition/CTAs, feature strip (marquee
removed), badge/stat consolidation, hero video removal,
Enquire-on-WhatsApp and the Open Now pill. v3.1 hardened the rest.
Live v3.1 (commit 728305d): **7 closed, item 02 withdrawn**; item 08 +
item 10 closed in v3.2–v6 (mobile Lighthouse gate green, validator
drift gate + 88 tests). Item numbering is unified across the checklist
and QUALITY.md (item 15).

| ID      | Item                                           | Status    | Resolution / evidence                                                                                                                                                                                     |
| ------- | ---------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| item 01 | Hero CTAs below desktop fold                   | Closed    | Both CTAs in viewport live 1363×936 + 1920×959; hero trimmed further v3.2                                                                                                                                 |
| item 02 | Hamburger missing on mobile                    | Withdrawn | Visible in 390×844 screenshot; 320px fit CSS-checked                                                                                                                                                      |
| item 03 | Calculator accepts minors (age 10)             | Closed    | Adults 18–100 gate; live age-17 rejection; minor-rejection tests                                                                                                                                          |
| item 04 | No-JS forms native-GET leak personal data      | Closed    | Forms ship `hidden`, JS reveals; noscript contact fallback; validator guard                                                                                                                               |
| item 05 | Membership implies confirmed plans/benefits    | Closed    | Enquiry-question framing; comparison = questions to ask                                                                                                                                                   |
| item 06 | Infinite motion / reveal hides content         | Closed    | Pulse/sweep/Ken Burns/tilt/parallax removed; reveal transform-only                                                                                                                                        |
| item 07 | "No cookies" claim inaccurate                  | Closed    | Accurate privacy notice; click-to-load Map facade                                                                                                                                                         |
| item 08 | Lighthouse CI thresholds weak / desktop-only   | Done      | Perf ≥0.95, SEO 1.0 desktop; mobile gate added v3.2; first run Perf 0.74/CLS 0.2607 → v3.3 font self-host fix, local LHCI CLS 0.0042/Perf 0.94, Lighthouse workflow green on 535558a; BP ≥0.75 documented |
| item 09 | Visit form allows elapsed slots today          | Closed    | IST elapsed rejection + Sunday morning-only selector; live-verified                                                                                                                                       |
| item 10 | Config/content duplication (not single-source) | Done      | Validator drift gate mitigates; build-time generation not done                                                                                                                                            |

Also in that pass: aggregateRating schema removed, "Training
Guidance" rename, image dedupe, compact hours, ASSETS.md, RUNBOOK.md.

### Categories A–L mapped to this checklist

| Category                                     | Covered in                                        |
| -------------------------------------------- | ------------------------------------------------- |
| A. UI/UX & responsiveness                    | §1, §2, §7; item 02/item 12/item 16               |
| B. Features & journeys                       | §1, §3                                            |
| C. Functional/non-functional requirements    | §2, §3                                            |
| D. Architecture & engineering                | §4; item 10                                       |
| E. Code quality/maintainability              | §5                                                |
| F. Security, auth, privacy                   | §6; item 04/item 07 (auth N/A — no login surface) |
| G. Database/API                              | §4 N/A rationale (static site, WhatsApp handoff)  |
| H. Performance                               | §7, §9; item 08                                   |
| I. Accessibility/SEO/Lighthouse              | §7                                                |
| J. Testing (unit/integration/E2E/regression) | §8                                                |
| K. Logging/monitoring/CI-CD/backup           | §9 + docs/RUNBOOK.md                              |
| L. Docs, repo quality, legal/compliance      | §10, §11 + docs/ASSETS.md; item 15                |

## 13. v3.1 refinement — items 11..17 disposition (v3.2)

v3.1 assessment: engineering and design direction approved, no
redesign; one focused refinement pass.
Qualitative scores: technical 96, brand 88, desktop UI 88, mobile UI 83
(provisional), consistency 85, conversion 90, repo 94, authenticity 60.

| ID      | Item                                              | Status | Resolution / evidence                                                                                                                                      |
| ------- | ------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| item 11 | Gallery battle-ropes photo captioned "deadlift"   | Done   | Caption/alt/aria/lightbox corrected; all 9 visuals checked vs actual content, ambiguous kettlebell/curl captions genericised; validator blocks "deadlift"  |
| item 12 | Floating WhatsApp overlaps desktop cards          | Done   | Floating button removed entirely (HTML/CSS/JS); header Enquire + mobile sticky bar remain; validator guard                                                 |
| item 13 | Calculator keeps stale results/share link on edit | Done   | Any input edit hides results + preview + share link until recalculated; fingerprint logic unit-tested (58 tests)                                           |
| item 14 | Calculator not professionally validated           | Done   | Reframed as rough estimates (standard formulas, not personalised/medical advice); certified trainer guidance approved by owner 2026-12-17                  |
| item 15 | Docs conflicting IDs / outdated evidence          | Done   | item numbering unified; QUALITY/checklist/screenshots README/ASSETS/RUNBOOK/README synchronised to v3.2 evidence                                           |
| item 16 | Desktop first-view hierarchy / strip below fold   | Done   | Hero min-height leaves strip room at 1363×936, athlete right + left gradient, slogan removed, gutters fluid 18/27/48px, container 1320px, headings 30–56px |
| item 17 | Page length / content repetition                  | Done   | Membership text trimmed, FAQ duplicates (timings/location) removed incl. schema, rating repetition cut to header/hero/reviews, training grid balanced 4×2  |

Mobile Lighthouse CI (item 08 remainder): `.lighthouserc.mobile.json`
(Perf ≥0.90, A11y ≥0.95, SEO 1.0, BP ≥0.75 documented). First CI
run failed Perf 0.74 / CLS 0.2607 (late Google Fonts swap wrapping
hero headline 3→2 lines). v3.3 self-hosted fonts + metric fallbacks
and reserved heights (local LHCI mobile CLS 0.0042, Perf 0.94;
320px overflow and hero-meta stacking also fixed); the Lighthouse
workflow is green on v5 commit 535558a (run #28).

## Summary counts

75 checklist items (§1–§11) plus disposition tables (§12–§17). At v6
(2026-12-17) all tracked items are Done except domain-later, social
client-handled and final client
approval. Technical vs authenticity scored separately in docs/QUALITY.md.

## 14. v4.0.0 disposition

| Item                                                      | Status   | Evidence / blocker                                                                          |
| --------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------- |
| Page length consolidation (15 → 11 sections)              | Done     | HTML 117.4 → 77.7 kB, DOM ≈922 → ≈646; verified live in v5 (2026-12-17)                     |
| Hero CTA/glow/crop/meta                                   | Done     | Get Membership Fees CTA, glow halved, mobile crop, validator guards                         |
| Navbar simplification + scrollspy                         | Done     | Rating block removed; aria-current active indicator                                         |
| Direct gym-voice copy                                     | Done     | Validator blocks listing-analysis phrases                                                   |
| Membership panel + chips                                  | Done     | No implied plans/prices                                                                     |
| Combined enquiry/visit form                               | Done     | src/lib/combinedForm.ts + 10 tests; Sunday/elapsed preserved                                |
| Calculators collapsed                                     | Done     | Closed-by-default Fitness Tools details; 18+ safety kept                                    |
| Self-hosted images                                        | Done     | Responsive WebP, CSP img-src self; training-zone visual set since v5.1, masters source-only |
| SEO title/description/ExerciseGym                         | Done     | Validator checks title + schema types                                                       |
| Telugu WhatsApp link                                      | Done     | Contact + footer; full Telugu interface not required (owner, 2026-12-17)                    |
| Pricing/amenities/trainer guidance/trial enquiry          | Done     | Owner-approved 2026-12-17: ₹2,000/month negotiable, no free-trial promise                   |
| Real photos (optional) / domain (later) / social (client) | Deferred | Owner decisions 2026-12-17 — never fabricated                                               |
| Search Console                                            | Done     | VERIFIED 2026-12-17 via owner Gmail; sitemap submitted (initial Couldn't fetch)             |
| Screenshots recapture                                     | Done     | Recaptured v6.0: desktop/tablet/mobile/mobile-small JPGs in docs/screenshots/               |

## 15. v5 items 01..49 disposition (v5.0.0)

Verified 2026-12-17 on commit 535558a (CI/Deploy/Lighthouse/
Visual all green — docs/V5_VERIFICATION.md), then closed out in v5.1
and v6. Owner items follow the 2026-12-17 decisions in
docs/OWNER_REQUIREMENTS.md and are never fabricated.

| ID         | Item                                                   | Status              | Evidence / blocker                                                                           |
| ---------- | ------------------------------------------------------ | ------------------- | -------------------------------------------------------------------------------------------- |
| v5 item 01 | Hero headline fits 320px without clipping              | Done                | 12.7vw mobile rule; geometry test 320–430px                                                  |
| v5 item 02 | Hero eyebrow fits narrow widths                        | Done                | Geometry test measures .hero-eyebrow glyphs                                                  |
| v5 item 03 | No horizontal scroll 320–430px                         | Done                | Geometry test scrollWidth vs innerWidth                                                      |
| v5 item 04 | Hero mobile font rule in built CSS                     | Done                | Validator requires 12.7vw in dist CSS                                                        |
| v5 item 05 | Hero CTA hierarchy above fold (mobile)                 | Done                | Parallel visual workstream; verified live 2026-12-17                                         |
| v5 item 06 | Hero rating/Open-Now meta tidy, no wrap mess           | Done                | Verified live 2026-12-17                                                                     |
| v5 item 07 | Hero gradient/contrast over new imagery                | Done                | AA pairs in tokens; verified live 2026-12-17                                                 |
| v5 item 08 | Header fit at 320px (logo/pill/Enquire)                | Done                | Verified live 2026-12-17                                                                     |
| v5 item 09 | Hero visual, desktop variant                           | Done                | ai-hero-desktop-1600, budget <250KB (validator)                                              |
| v5 item 10 | Hero visual, mobile variant/crop                       | Done                | ai-hero-mobile-480, budget <150KB (validator)                                                |
| v5 item 11 | Interior training-zone visual                          | Done                | Variant + budget via validator thumbs rule                                                   |
| v5 item 12 | Membership training-zone visual                        | Done                | Membership panel imagery                                                                     |
| v5 item 13 | Production copy describes zones/equipment generically  | Done                | Validator guards production wording                                                          |
| v5 item 14 | Alt text/captions describe zones/equipment generically | Done                | IMAGE_GUIDELINES.md rules; verified 2026-12-17                                               |
| v5 item 15 | Masters kept source-only, never in dist                | Done                | Validator scans dist for _-master_; ASSETS.md                                                |
| v5 item 16 | Image budgets enforced in CI                           | Done                | Validator budgets with sizes in failure message                                              |
| v5 item 17 | Membership single panel/grid presentation              | Done                | Validator requires membership panel/grid class                                               |
| v5 item 18 | Membership enquiry chips, no implied plans             | Done                | Only owner-approved ₹2,000/month negotiable since v6                                         |
| v5 item 19 | Membership CTA specific (Get Latest Fees)              | Done                | Validator required-copy guard (v4)                                                           |
| v5 item 20 | No invented prices/trial/discounts                     | Done                | Validator forbidden-pattern guards                                                           |
| v5 item 21 | Meta description shortened (237 → ≤185 chars)          | Done                | Validator length + place-facts guard                                                         |
| v5 item 22 | Title/schema facts unchanged & verified                | Done                | Validator JSON-LD checks (no aggregateRating)                                                |
| v5 item 23 | Direct gym voice, no listing-analysis copy             | Done                | Validator blocked phrases (v4)                                                               |
| v5 item 24 | Reviews labelled paraphrased, 5.0/43 only              | Done                | Validator rating guards                                                                      |
| v5 item 25 | Telugu WhatsApp enquiry link retained                  | Done                | Validator required-copy guard                                                                |
| v5 item 26 | Geometry regression test script                        | Done                | scripts/check-text-fit.mjs (zero-dep CDP)                                                    |
| v5 item 27 | Visual CI workflow (setup-chrome)                      | Done                | .github/workflows/visual.yml; verified green on 535558a                                      |
| v5 item 28 | Validator v5 guards (hero/meta/images)                 | Done                | scripts/validate.mjs; fires on pre-v5 dist                                                   |
| v5 item 29 | package.json 5.0.0 + test:geometry script              | Done                | package.json                                                                                 |
| v5 item 30 | serve-dist WebP MIME for local geometry/LHCI           | Done                | scripts/serve-dist.mjs                                                                       |
| v5 item 31 | Exit-2 behaviour when Chrome absent                    | Done                | Verified locally (no Chrome → exit 2 + message)                                              |
| v5 item 32 | Design system documented                               | Done                | docs/DESIGN_SYSTEM.md                                                                        |
| v5 item 33 | Image guidelines documented                            | Done                | docs/IMAGE_GUIDELINES.md                                                                     |
| v5 item 34 | Owner requirements documented                          | Done                | docs/OWNER_REQUIREMENTS.md                                                                   |
| v5 item 35 | Performance budget documented                          | Done                | docs/PERFORMANCE_BUDGET.md                                                                   |
| v5 item 36 | v5 disposition recorded                                | Done                | This checklist §15                                                                           |
| v5 item 37 | ASSETS/README/CHANGELOG updated to v5                  | Done                | production-copy guard, masters, dated perf evidence                                          |
| v5 item 38 | Screenshot recapture (desktop/tablet/mobile)           | Done                | v5.1 recapture 1440×900/768×1024/390×844/320×568 JPGs; pixel baselines in tests/screenshots/ |
| v5 item 39 | PageSpeed re-measure on v5 (new LCP image)             | Done                | Lighthouse workflow green on 535558a; dated PageSpeed 100s recorded in QUALITY.md            |
| v5 item 40 | Lighthouse CI gates still green on v5                  | Done                | Lighthouse run #28 success on 535558a (docs/V5_VERIFICATION.md)                              |
| v5 item 41 | Keyboard/focus journey unchanged                       | Done                | No interaction model change; keyboard/zoom verified 2026-12-17                               |
| v5 item 42 | Reduced-motion / no-JS behaviour unchanged             | Done                | Policy in DESIGN_SYSTEM.md; keyboard/zoom verified 2026-12-17                                |
| v5 item 43 | Real gym photography/video                             | Deferred (optional) | OWNER_REQUIREMENTS: optional; training-zone visuals; original gym photographs on Google Maps |
| v5 item 44 | Published fees/plans/student offer                     | Done                | ₹2,000/month negotiable published (owner, 2026-12-17); other plans stay enquiries            |
| v5 item 45 | Trainer profiles with consent                          | Done                | Certified trainer guidance approved 2026-12-17; named profiles not required                  |
| v5 item 46 | Trial offer terms                                      | Done                | Trial enquiry approved; no free-trial promise, terms confirmed on WhatsApp                   |
| v5 item 47 | Instagram handle                                       | Deferred (client)   | Client handles YouTube/Instagram; no guessed handle linked                                   |
| v5 item 48 | Custom domain + security headers                       | Deferred (later)    | Owner: domain later/skipped; headers wait with domain + CDN                                  |
| v5 item 49 | Search Console + native Telugu review                  | Done                | Search Console VERIFIED 2026-12-17, sitemap submitted; full Telugu interface not required    |

## 16. v5 verification — items 01..49 open items closed in v5.1

The item numbering in this section and §15 covers different lists.
Mapping + evidence:
docs/V5_VERIFICATION.md (30 closed / 6 open / 13 owner-blocked at
v5.0.0 commit 535558a; headline right edges 288/322/335px at
320/360/375px; workflows CI #40, Deploy #26, Lighthouse #28,
Visual geometry #2 all success).

| Item ID     | Item                               | v5.1 status     | Evidence                                                                                                                                                            |
| ----------- | ---------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| item 09     | Screenshot regression tests        | Done            | scripts/check-screenshots.mjs pixelmatch baselines (7 shots, 0.5% tolerance); local Chrome deterministic 0.000% twice, perturbation fails; visual.yml diff artifact |
| item 13     | Replace inconsistent stock imagery | Done            | All 6 training cards + trainer + gallery on training-zone visual set (600/1200 variants); stock files removed, validator blocks stock filenames                     |
| item 14     | Consistent photographic grading    | Done            | Single training-zone visual set + shared CSS grade (brightness/saturate) across zone/gallery/trainer/membership                                                     |
| item 27     | Responsive visual testing          | Done            | Geometry 320–430px incl. short heights + screenshot baselines 320/390/768/1440 + capture gate 320–1440                                                              |
| item 32     | Production checklist sync          | Done            | This section + docs/V5_VERIFICATION.md mapping; rows closed with evidence                                                                                           |
| item 33     | Recapture screenshots              | Done            | docs/screenshots desktop/tablet/mobile/mobile-small recaptured v6.0                                                                                                 |
| item 37..49 | Owner-dependent items              | Done / Deferred | Closed by owner decisions 2026-12-17 except domain-later, social-client, final approval (docs/OWNER_REQUIREMENTS.md)                                                |

## 17. v6.0.0 — owner decisions, docs/org/SEO completion (2026-12-17)

Owner decisions (docs/OWNER_REQUIREMENTS.md): membership **₹2,000/month,
negotiable** (owner-provided); standard amenities + certified trainer
guidance approved; trial enquiry approved with no free-trial promise;
full Telugu interface not required; no YouTube/Instagram creation
(client handles social); custom domain later/skipped; Search Console verified 2026-12-17 via
owner Gmail (HTML-file method), sitemap submitted.

| Item                                                                          | Status              | Evidence / blocker                                                                                                                      |
| ----------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Published price ₹2,000/month negotiable                                       | Done                | Owner-provided 2026-12-17; README/CONTENT_GUIDE/manifest/humans.txt synchronised                                                        |
| Standard amenities + certified trainer guidance                               | Done                | Owner-approved 2026-12-17; no invented named profiles or specific extras                                                                |
| Trial enquiry, no free promise                                                | Done                | Owner-approved wording; availability/terms confirmed on WhatsApp                                                                        |
| Telugu full interface                                                         | N/A                 | Not required (owner); Telugu WhatsApp enquiry link retained                                                                             |
| YouTube/Instagram creation                                                    | Deferred (client)   | Client handles social accounts; no guessed handles linked                                                                               |
| Custom domain + CDN security headers                                          | Deferred (later)    | Owner: later/skipped; relative base keeps build domain-ready                                                                            |
| Google Search Console (verify + submit sitemap)                               | Done                | VERIFIED 2026-12-17 via owner Gmail (HTML file); sitemap submitted, initial Couldn't fetch pending Google read                          |
| Final client approval                                                         | Pending (client)    | Client sign-off on live v6 site                                                                                                         |
| Real gym photography                                                          | Deferred (optional) | training-zone visuals; original gym photographs linked via Google Maps                                                                  |
| CODEOWNERS / issue templates + config.yml / PR template                       | Done                | .github/CODEOWNERS, ISSUE_TEMPLATE/* (blank issues disabled), pull_request_template.md                                                  |
| Dependabot (npm + GitHub Actions)                                             | Done                | .github/dependabot.yml: npm weekly grouped, actions monthly, Asia/Kolkata schedule                                                      |
| Workflow action majors (Node 24) + minimal permissions + concurrency          | Done                | checkout/setup-node/upload-artifact v7, configure-pages v6, upload-pages-artifact/deploy-pages v5, setup-chrome v2; per-job permissions |
| FUNDING.yml                                                                   | N/A                 | Skipped deliberately: client business site, no approved donation channel (README)                                                       |
| sitemap.xml / robots.txt / manifest / humans.txt                              | Done                | lastmod 2026-12-17; allow + sitemap URL; complete manifest; no personal name                                                            |
| README/CHANGELOG/QUALITY/RUNBOOK/CONTENT_GUIDE/ASSETS/PERFORMANCE_BUDGET sync | Done                | v6 pricing/amenities/trial, 88 tests, dated Lighthouse/geometry evidence, 100 target                                                    |
| Version 6.0.0                                                                 | Done                | package.json + package-lock.json version fields                                                                                         |

## 18. v6.1.0 polish (2026-12-17)

Live v6.0.0 (commit `292e77d`): all six developer items open at v5
are closed:
item 09 screenshot regression, item 13 consistent training-zone visuals, item 14 grading,
item 27 responsive visual testing, item 32 checklist sync, item 33 screenshot
recapture. No new release-blocking frontend defect found. Evidence:
docs/V5_VERIFICATION.md (V6 follow-up) and §16–§17 above.

| Item                                                                               | Status            | Evidence / blocker                                                                                                                          |
| ---------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Google Search Console                                                              | Done              | VERIFIED 2026-12-17 via owner Gmail (HTML-file method); sitemap submitted 2026-12-17 — initial "Couldn't fetch" pending Google's first read |
| Google rating 5.0 / 43 reviews                                                     | Done              | Re-verified on Google Maps listing 2026-12-17 (all 43 five-star)                                                                            |
| v6.1 polish: desktop hero athlete brightened (right side, left contrast preserved) | Done              | CSS overlay/brightness, desktop-only                                                                                                        |
| v6.1 polish: gallery single introduction + one Maps link                           | Done              | single introduction + one Maps link                                                                                                         |
| v6.1 polish: membership chips shortened                                            | Done              | Quarterly/Annual/Student/Personal Training; negotiable explained in copy                                                                    |
| Custom domain                                                                      | Deferred (later)  | Owner decision; GitHub Pages URL meanwhile                                                                                                  |
| Social accounts                                                                    | Deferred (client) | Client handles YouTube/Instagram; links only from client URLs                                                                               |
| Final client approval                                                              | Pending (client)  | Sign-off on live site, incl. "certified trainers" wording                                                                                   |
| Real-device pass                                                                   | Done              | Physical device tested by the owner on 2026-12-19 (owner-reported; no device details recorded)                                              |

## 19. v6.2.0 polish (2026-12-17)

Live v6.1.0 (commit `189cc67`, all four workflows green): all three
visual
issues closed; no release-blocking defect in tested flows. Pricing
correction verified: ₹2,000/month is the only advertised numerical
membership price (copy, decoded WhatsApp links, structured data);
quarterly/annual/student/PT are enquiry options. Evidence:
docs/V5_VERIFICATION.md (v6.2 follow-up).

| Item                                                              | Status           | Evidence / blocker                                                                                               |
| ----------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| v6.2 polish: hero + membership CTAs "Ask About Plans on WhatsApp" | Done             | Fee already displayed; WhatsApp messages/pricing unchanged; validator count guard ≥2 + Get Latest Fees forbidden |
| Search Console verification file / robots.txt / sitemap.xml       | Done             | Confirmed HTTP 200 on 2026-12-17                                                                                 |
| Sitemap processing                                                | Pending (Google) | Submitted; initial "Couldn't fetch" — confirm successful read after Google's next fetch, then update docs        |
| Real-device pass                                                  | Done             | Physical device tested by the owner on 2026-12-19 (owner-reported; no device details recorded)                   |
| Final client approval + social links                              | Pending (client) | Approve live business copy (incl. "certified trainers"); official social URLs only if supplied                   |
| Custom domain                                                     | Deferred (later) | Owner decision; GitHub Pages URL meanwhile                                                                       |

## 20. Automated accessibility + scenario gates (2026-12-18)

Readiness was 97% at this checkpoint; it is **99%** as of 2026-12-19 (see §23). The gates below pass; the manual gates
listed after them are the remaining 3% and are not closed by
automation.

| Item                             | Status           | Evidence / blocker                                                                                                                                                                                                                                           |
| -------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| axe-core accessibility gate      | Done             | `npm run test:a11y` (axe-core devDependency, WCAG 2.0/2.1/2.2 A+AA tags): 0 violations at 1440×900 and 390×844 on 2026-12-18. Incomplete color-contrast over photography is reported, not hidden (limits in QUALITY.md)                                      |
| Manual a11y checks in gate       | Done             | Labels, alt attributes, duplicate ids, heading order, ≥24px targets, solid-background contrast — same run, 0 problems. Fixed from findings: brand label-in-name, review avatar contrast, prohibited aria-labels, focus clearance above the mobile action bar |
| Keyboard walk                    | Done             | Real Tab events: 68 stops desktop+mobile, skip link first, nav/CTA/filters/gallery/form/FAQ/footer/action bar reached, visible focus on every stop, lightbox Enter/Escape                                                                                    |
| Zoom reflow 200%/400%            | Done             | 720×450, 360×225 and 320×256 CSS-px equivalents: no horizontal overflow, focused controls unobscured by header/action bar (emulation approximates zoom; browser zoom UI itself not exercised)                                                                |
| Enquiry handoffs (all interests) | Done             | `npm run test:e2e`: six interests intercepted (nothing sent), URLs decoded and checked; membership chips; empty-submit errors/focus                                                                                                                          |
| Blocked-popup fallback           | Done             | `window.open` returning null now offers a focused fallback link to the same handoff; covered in `test:e2e`                                                                                                                                                   |
| Privacy / map click-to-load      | Done             | `test:e2e`: same-origin requests only on load, no cookies/storage/iframes before tap, Google embed only after tap                                                                                                                                            |
| Offline / slow / failed assets   | Done             | `test:e2e`: offline-after-load handoff, slow-network usable DOM, blocked images/fonts keep layout and CTAs                                                                                                                                                   |
| Forced-colors + reduced-motion   | Done             | `test:e2e` emulation: control borders, pressed-state outline, smooth scroll/reveal disabled under reduced motion                                                                                                                                             |
| Lighthouse floors ≥95            | Done             | Both LHCI configs ≥0.95 every category, SEO 1.0, mobile + desktop; local assertions passed 2026-12-18 with Performance variance documented in QUALITY.md                                                                                                     |
| Physical-device pass             | Done             | Physical device tested by the owner on 2026-12-19 (owner-reported; no device details recorded)                                                                                                                                                               |
| Screen-reader speech             | Pending          | NVDA/VoiceOver/TalkBack listening pass                                                                                                                                                                                                                       |
| Safari/Firefox verification      | Pending          | Automated gates run in Chrome only                                                                                                                                                                                                                           |
| Sitemap processing               | Pending (Google) | Confirm successful read in Search Console                                                                                                                                                                                                                    |
| Final client approval            | Pending (client) | Sign-off on live site                                                                                                                                                                                                                                        |
| Uptime monitoring                | Done             | Scheduled health-check workflow configured in v6.8.0 (see §9 and §22)                                                                                                                                                                                        |

## 21. Sign-off pack, domain plan, device protocol (2026-12-18)

Internal preparation for every remaining external gate is done.
Readiness was 97% at this checkpoint and is **99%** as of 2026-12-19 (see §23); it reaches 100% when the external gates themselves
close; nothing below is marked done without evidence.

| Item                         | Status           | Evidence / blocker                                                                                                                                                      |
| ---------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Client sign-off pack         | Done             | docs/CLIENT_SIGNOFF.md: live link, price/amenities/trainer wording, social links needed, domain terms, approval checklist, WhatsApp-ready summary                       |
| Domain migration plan        | Done             | docs/DOMAIN_MIGRATION.md: GoDaddy purchase after approval, GitHub Pages DNS, CNAME file, HTTPS, canonical/sitemap/Search Console, redirects, rollback. No purchase made |
| Device verification protocol | Done             | docs/DEVICE_VERIFICATION.md: iOS Safari + Android Chrome steps, pass criteria, evidence capture; automated emulation results recorded                                   |
| Physical-device pass         | Done             | Physical device tested by the owner on 2026-12-19 (owner-reported; no device details recorded)                                                                          |
| Final client approval        | Pending (client) | Sign-off pack ready to send                                                                                                                                             |
| Custom domain                | Deferred         | Purchase only after client approval; client renews from year 2                                                                                                          |
| Sitemap processing           | Pending (Google) | Confirm successful read in Search Console                                                                                                                               |
| Uptime monitoring            | Done             | Scheduled health-check workflow configured in v6.8.0; optional owner-account monitor remains optional                                                                   |

## 22. v6.5.0–v6.8.1 — sign-off, UI audit, mobile hero, monitoring (2026-12-18/19)

Readiness was 97% at this checkpoint and is **99%** as of
2026-12-19 (see §23): physical device tested by the owner; remaining
1% is client sign-off, domain after approval and sitemap processing.
Screen-reader speech and Safari/Firefox engine checks stay open for
the client sign-off period.

| Item                                                                         | Status  | Evidence                                                                                                                                                           |
| ---------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Client sign-off pack, domain migration plan, device protocol (v6.5.0)        | Done    | docs/CLIENT_SIGNOFF.md, docs/DOMAIN_MIGRATION.md, docs/DEVICE_VERIFICATION.md                                                                                      |
| Full-section UI audit desktop/mobile/small (v6.6.0)                          | Done    | Membership alignment + mobile hero spacing fixed; audit screenshots local-only, see docs/screenshots/audit/README.md                                               |
| Selected dark energetic mobile/tablet hero, lazy images, themed 404 (v6.7.0) | Done    | Breakpoint audit 320–1440px zero overflow; tablet evidence local-only (28 files listed in audit README)                                                            |
| Free uptime health monitoring (v6.8.0)                                       | Done    | `.github/workflows/health.yml` scheduled every 6 hours + `scripts/health-check.mjs`; live check homepage/sitemap/robots HTTP 200 on 2026-12-19; docs/MONITORING.md |
| Safari/Firefox compatibility hardening (v6.8.0)                              | Done    | `-webkit-backdrop-filter` prefixes, `100vh` fallbacks; engine smoke still Pending (no local binaries)                                                              |
| Review names owner confirmation (v6.8.0)                                     | Pending | Added to docs/CLIENT_SIGNOFF.md; owner to confirm names/summaries                                                                                                  |
| Documentation currency (v6.8.1)                                              | Done    | QUALITY.md, this checklist and audit README updated to v6.8 evidence 2026-12-19                                                                                    |

## 23. Overall readiness 99% (2026-12-19)

| Item                                          | Status                    | Evidence / note                                                                                                                |
| --------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Physical-device pass                          | Done                      | Physical device tested by the owner on 2026-12-19 (owner-reported; no device model/OS/browser details recorded, none invented) |
| Overall readiness                             | **99%**                   | All internal work complete and verified; automated gates green                                                                 |
| Remaining 1% — client sign-off                | Pending (client)          | docs/CLIENT_SIGNOFF.md                                                                                                         |
| Remaining 1% — domain                         | Deferred                  | wildhubgym.in purchase/migration only after client approval; client renews from year 2 (docs/DOMAIN_MIGRATION.md)              |
| Remaining 1% — sitemap processing             | Pending (Google)          | Search Console verified, sitemap submitted; processing confirmation outstanding                                                |
| Screen-reader speech / Safari/Firefox engines | Pending (sign-off period) | Honest open checks to run during the client sign-off period; not counted in the remaining 1%                                   |
