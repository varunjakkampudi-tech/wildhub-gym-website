# WILDHUB Gym — Production Checklist

Structured production-readiness checklist (CareerScope-style), created for v3
(2026-12-17). Status values: **Done** (implemented + verified with evidence),
**Partial** (implemented, verification incomplete), **Blocked** (external
dependency), **N/A** (not applicable, rationale given). No item is marked
Done without evidence. Live site:
https://varunjakkampudi-tech.github.io/wildhub-gym-website/ · Repo:
https://github.com/varunjakkampudi-tech/wildhub-gym-website

## 1. Features & user journeys

| Item                                                                                                                                | Status  | Acceptance criteria                                   | Evidence / blocker                                       |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------- | -------------------------------------------------------- |
| Header: brand, nav (Training dropdown, Gallery, Membership, About, Contact), live Open Now pill, Google rating, Enquire on WhatsApp | Done    | Matches reference composition; rating 5.0/43 verified | v3 code + local screenshots; live re-verify after deploy |
| Hero: eyebrow, italic headline, CTAs, rating row                                                                                    | Done    | Start Your Journey + Book a Visit work; AA contrast   | Local desktop/mobile screenshots 2026-12-17              |
| Feature strip (4 items, icons, dividers)                                                                                            | Done    | 4→2→1 responsive grid                                 | Local screenshots                                        |
| Training goal filters + cards                                                                                                       | Done    | Filter changes cards, pressed state, live status      | Live QA 2026-12-17 (8→3 Fat loss)                        |
| Gallery + lightbox                                                                                                                  | Done    | Dialog, Esc/arrows, focus trap/return, counter        | Live keyboard QA 2026-12-17                              |
| Training Guidance (renamed v3.1; no invented profiles)                                                                              | Done    | Review-evidenced copy only; nav label matches         | Content validator guards                                 |
| Reviews carousel                                                                                                                    | Done    | No dead buttons when no overflow                      | Live re-verification 2026-12-17                          |
| Membership enquiry cards + questions table (v3.1)                                                                                   | Done    | Framed as questions; no implied plans/benefits        | Validator blocks ₹ prices; copy audit v3.1               |
| BMI/TDEE calculators (adults 18+, stale-safe v3.2)                                                                                  | Partial | 18–100 gate, edit invalidates results/share, preview  | 58 tests incl. WH-13; professional validation pending    |
| Book-a-visit                                                                                                                        | Done    | Rejects past/elapsed/Sunday-evening; slots filtered   | Unit tests elapsed+Sunday; live QA                       |
| Timings + live open status                                                                                                          | Done    | IST-correct, today highlighted                        | openNow tests incl. shortLabel                           |
| Location + click-to-load Map facade (v3.1)                                                                                          | Done    | No iframe/cookies until tapped; directions w/o JS     | Validator blocks auto-embedded map iframe                |
| FAQ                                                                                                                                 | Done    | Native disclosure, keyboard, schema matches           | Live QA                                                  |
| Enquiry form → WhatsApp                                                                                                             | Done    | Validation, aria errors, no storage                   | Live QA                                                  |
| Mobile sticky Call/WhatsApp/Directions bar (floating button removed v3.2, WH-12)                                                    | Done    | No floating overlap; header Enquire on desktop        | Validator blocks wa-float; Bro re-review                 |
| Owner-content slots (photos/prices/trainers/transformations/Instagram/trial)                                                        | Blocked | Render when populated, hide when empty                | Code + tests done; owner inputs pending                  |

## 2. Functional / non-functional requirements

| Item                               | Status  | Acceptance criteria                                                 | Evidence / blocker                                  |
| ---------------------------------- | ------- | ------------------------------------------------------------------- | --------------------------------------------------- |
| Works without JavaScript           | Done    | Content/links static; forms hidden + noscript contact (no GET leak) | Validator form guard on built HTML                  |
| Reduced-motion support             | Done    | No infinite motion at all (v3.1); reveal transform-only             | animations.css policy; reduced-motion block         |
| Data-saver / slow-network hero     | Done    | No hero video shipped; responsive WebP srcset                       | v3 removed video; hero srcset 640–1600w             |
| 320px reflow, no horizontal scroll | Partial | No clipping at 320px                                                | CSS rules; browser zoom test unavailable            |
| Browser compatibility (evergreen)  | Partial | Chrome/Edge/Firefox/Safari current                                  | Chrome verified; Safari/Firefox device pass pending |

## 3. Pages, components, journeys (positive/negative/edge/failure)

| Item                                                 | Status  | Acceptance criteria                                             | Evidence / blocker                              |
| ---------------------------------------------------- | ------- | --------------------------------------------------------------- | ----------------------------------------------- |
| Positive: enquiry/booking/calculator happy paths     | Done    | Correct WhatsApp text/results                                   | Live QA + unit tests                            |
| Negative: empty/invalid forms                        | Done    | Inline errors, focus to first error, no invalid pre-interaction | Live a11y QA 2026-12-17                         |
| Edge: Sunday hours, closing minute, past dates       | Done    | Boundary semantics tested                                       | openNow/booking tests                           |
| Edge: calculator extremes (age/height/weight bounds) | Done    | Range validation + BMR floor                                    | calculators tests                               |
| Failure: images/fonts fail to load                   | Partial | Content readable, reserved space, no CLS                        | Fallbacks coded; failure-injection test not run |
| Failure: WhatsApp/Maps unavailable                   | Partial | Call/address alternatives visible                               | tel/address present; external outage untestable |

## 4. Architecture & engineering standards

| Item                                  | Status  | Acceptance criteria                                                     | Evidence / blocker                                                       |
| ------------------------------------- | ------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Stack fit (static, zero runtime deps) | Done    | Vite + strict TS, layered CSS                                           | README rationale; JS 6.24 kB gzip (v3 build)                             |
| Single source of truth for gym facts  | Partial | config + static HTML duplicated; validator drift gate                   | WH-10 partial (Bro): build-time generation not done                      |
| Pure logic layer portable (lib/)      | Done    | No DOM in lib                                                           | Code structure                                                           |
| Backend / database / API              | N/A     | No accounts, payments or stored data; WhatsApp is the backend by design | Rationale in ARCHITECTURE.md; revisit only if bookings/accounts approved |
| Authentication / authorization        | N/A     | No login surface exists                                                 | —                                                                        |
| Scalability                           | Done    | Static CDN hosting, cacheable assets                                    | GitHub Pages                                                             |

## 5. Code quality

| Item                                | Status | Acceptance criteria                       | Evidence / blocker                              |
| ----------------------------------- | ------ | ----------------------------------------- | ----------------------------------------------- |
| TypeScript strict, ESLint, Prettier | Done   | npm run check green                       | CI on every push                                |
| No placeholder/demo data            | Done   | Validator blocks lorem/TODO/fake offers   | validate.mjs                                    |
| Dead code removal                   | Done   | No marquee/video/floating/hero-ghost code | Pruned v3.2; grep-verified in src/ + index.html |
| Dependency hygiene                  | Done   | Dependabot configured                     | .github/dependabot.yml                          |

## 6. Security & privacy

| Item                             | Status  | Acceptance criteria                                             | Evidence / blocker                                                |
| -------------------------------- | ------- | --------------------------------------------------------------- | ----------------------------------------------------------------- |
| CSP (meta), no trackers/scripts  | Done    | Strict CSP, zero third-party JS                                 | index.html; Lighthouse BP audit                                   |
| Security headers (HSTS/COOP/XFO) | Blocked | Headers set on responses                                        | GitHub Pages cannot set custom headers; needs custom domain + CDN |
| Third-party cookies              | Partial | Disclosed accurately; map click-to-load                         | Footer privacy note v3.1; Pexels _cfuvid remains until self-host  |
| Personal data handling           | Done    | No storage; no-JS forms cannot GET-submit; preview before share | Validator guard + calculator preview v3.1                         |
| Secrets in repo                  | Done    | None; tokens via secure vault only                              | Repo audit                                                        |

## 7. Performance, accessibility, SEO

| Item                             | Status  | Acceptance criteria                               | Evidence / blocker                                                |
| -------------------------------- | ------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| Lighthouse live (mobile+desktop) | Done    | ≥95 all categories                                | PageSpeed v3.1 2026-12-17: 100/100/100/100 both, CLS 0.008 mobile |
| Core Web Vitals (lab)            | Done    | LCP ≤2.5s, CLS ≤0.1, TBT low                      | LCP 1.1s, CLS 0.008, TBT 0 (v3.1 mobile)                          |
| WCAG 2.2 AA (automated)          | Done    | Lighthouse a11y 100                               | PageSpeed + CI gate ≥95                                           |
| Keyboard-only journey            | Done    | Skip link→nav→filters→lightbox→forms              | Live keyboard QA 2026-12-17                                       |
| Screen-reader speech             | Blocked | NVDA/VoiceOver pass                               | No SR available in this environment                               |
| SEO meta/OG/schema/sitemap       | Done    | HealthClub (no aggregateRating, v3.1)+FAQ, PNG OG | Validator blocks aggregateRating; visible 5.0/43 stays            |
| WhatsApp share preview           | Blocked | Preview card renders on phone                     | Needs the owner's phone check                                     |

## 8. Testing

| Item                | Status  | Acceptance criteria              | Evidence / blocker                                        |
| ------------------- | ------- | -------------------------------- | --------------------------------------------------------- |
| Unit tests          | Done    | Logic covered (58 tests)         | Vitest in CI                                              |
| Integration tests   | Partial | Form→WhatsApp flows              | Covered by live manual QA; no automated integration suite |
| E2E tests           | Partial | Critical journeys automated      | Manual live QA done; Playwright suite not yet added       |
| Regression gate     | Done    | CI + Lighthouse gates on push/PR | Workflows green 2026-12-17 (728305d v3.1)                 |
| Real-device testing | Blocked | iOS + Android pass               | iPhone available to the owner; Android device unavailable |

## 9. Logging, monitoring, CI/CD, backup

| Item                                    | Status  | Acceptance criteria                          | Evidence / blocker                                                            |
| --------------------------------------- | ------- | -------------------------------------------- | ----------------------------------------------------------------------------- |
| CI (typecheck/lint/test/build/validate) | Done    | Green on main                                | Actions runs 2026-12-17                                                       |
| CD (GitHub Pages deploy)                | Done    | Auto-deploy on main                          | Actions runs 2026-12-17                                                       |
| Lighthouse CI gate (desktop+mobile)     | Partial | Desktop Perf≥0.95/SEO 1.0; mobile Perf≥0.90  | Desktop green 728305d; mobile job added v3.2, first run pending parent upload |
| Uptime/error monitoring                 | Partial | Alert if site down                           | No monitor configured; static site, low risk                                  |
| Analytics                               | N/A     | Privacy-first; no trackers by decision       | Revisit only with owner consent + privacy note                                |
| Backup/recovery                         | Done    | Git history + local copy; redeploy from repo | GitHub remote is source of truth                                              |

## 10. Documentation & repo quality

| Item                                         | Status  | Acceptance criteria               | Evidence / blocker                            |
| -------------------------------------------- | ------- | --------------------------------- | --------------------------------------------- |
| README (badges, screenshots, stack, roadmap) | Done    | Professional, current             | README.md (v3 update)                         |
| Architecture + flowcharts                    | Done    | Mermaid diagrams                  | docs/ARCHITECTURE.md                          |
| Content guide (verified vs unverified)       | Done    | Owner slot examples               | docs/CONTENT_GUIDE.md                         |
| Quality scorecard                            | Done    | Honest %, measured evidence       | docs/QUALITY.md                               |
| This checklist                               | Done    | Status+criteria+evidence per item | This file                                     |
| CONTRIBUTING/SECURITY/CoC/LICENSE/templates  | Done    | Present                           | Repo root + .github                           |
| Screenshots current with design              | Partial | Desktop/tablet/mobile of v3.2     | v3 shots in repo; recapture after v3.2 deploy |

## 11. Business, legal, compliance

| Item                                        | Status  | Acceptance criteria               | Evidence / blocker                                         |
| ------------------------------------------- | ------- | --------------------------------- | ---------------------------------------------------------- |
| No fabricated prices/trial/trainers/reviews | Done    | Validator-enforced                | validate.mjs guards incl. wrong 4.8 rating                 |
| Stock imagery labelled illustrative         | Done    | Credit + real-photos Maps link    | Footer/gallery copy                                        |
| Real gym photos                             | Blocked | Owner-approved photos             | Owner input pending                                        |
| Published fees / trial terms                | Blocked | Owner-confirmed only              | Owner input pending                                        |
| Trainer profiles / transformations consent  | Blocked | Named + consented                 | Owner input pending                                        |
| Instagram / custom domain                   | Blocked | Owner decision                    | Pending                                                    |
| Accessibility statement / privacy note      | Partial | Public statement page             | Privacy covered in FAQ; standalone statement not added     |
| Visual design sign-off                      | Partial | Independent review of rendered UI | Bro v3.1: 8.7/10 conditional; v3.2 fixes pending re-review |

## 12. Bro (ChatGPT) review — WH-01..WH-10 disposition (Bro's original IDs)

Bro reviewed **v2**; v3 already addressed header/nav, hero composition/CTAs,
feature strip (marquee removed), badge/stat consolidation, hero video
removal, Enquire-on-WhatsApp and the Open Now pill. v3.1 hardened the rest.
Bro re-reviewed live v3.1 (commit 728305d): **7 closed, WH-02 withdrawn,
WH-08 + WH-10 partial.** IDs below are Bro's original numbering, unified
across checklist, QUALITY.md and docs/reviews/ in v3.2 (WH-15).

| ID    | Claim                                          | Verdict   | Resolution / evidence                                                                                                                                                                  |
| ----- | ---------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WH-01 | Hero CTAs below desktop fold                   | Closed    | Both CTAs in viewport live 1363×936 + 1920×959; hero trimmed further v3.2                                                                                                              |
| WH-02 | Hamburger missing on mobile                    | Withdrawn | Bro withdrew: visible in 390×844 screenshot; 320px fit CSS-checked                                                                                                                     |
| WH-03 | Calculator accepts minors (age 10)             | Closed    | Adults 18–100 gate; live age-17 rejection; minor-rejection tests                                                                                                                       |
| WH-04 | No-JS forms native-GET leak personal data      | Closed    | Forms ship `hidden`, JS reveals; noscript contact fallback; validator guard                                                                                                            |
| WH-05 | Membership implies confirmed plans/benefits    | Closed    | Enquiry-question framing; comparison = questions to ask                                                                                                                                |
| WH-06 | Infinite motion / reveal hides content         | Closed    | Pulse/sweep/Ken Burns/tilt/parallax removed; reveal transform-only                                                                                                                     |
| WH-07 | "No cookies" claim inaccurate                  | Closed    | Accurate privacy notice; click-to-load Map facade                                                                                                                                      |
| WH-08 | Lighthouse CI thresholds weak / desktop-only   | Partial   | Perf ≥0.95, SEO 1.0 desktop; mobile gate added v3.2; first run Perf 0.74/CLS 0.2607 → v3.3 font self-host fix, local LHCI CLS 0.0042/Perf 0.94, CI re-run pending; BP ≥0.75 documented |
| WH-09 | Visit form allows elapsed slots today          | Closed    | IST elapsed rejection + Sunday morning-only selector; live-verified                                                                                                                    |
| WH-10 | Config/content duplication (not single-source) | Partial   | Validator drift gate mitigates; build-time generation not done                                                                                                                         |

Also from that review: aggregateRating schema removed, "Training
Guidance" rename, image dedupe, compact hours, ASSETS.md, RUNBOOK.md.

### Bro categories A–L mapped to this checklist

| Bro category                                 | Covered in                                       |
| -------------------------------------------- | ------------------------------------------------ |
| A. UI/UX & responsiveness                    | §1, §2, §7; WH-02/WH-12/WH-16                    |
| B. Features & journeys                       | §1, §3                                           |
| C. Functional/non-functional requirements    | §2, §3                                           |
| D. Architecture & engineering                | §4; WH-10                                        |
| E. Code quality/maintainability              | §5                                               |
| F. Security, auth, privacy                   | §6; WH-04/WH-07 (auth N/A — no login surface)    |
| G. Database/API                              | §4 N/A rationale (static site, WhatsApp handoff) |
| H. Performance                               | §7, §9; WH-08                                    |
| I. Accessibility/SEO/Lighthouse              | §7                                               |
| J. Testing (unit/integration/E2E/regression) | §8                                               |
| K. Logging/monitoring/CI-CD/backup           | §9 + docs/RUNBOOK.md                             |
| L. Docs, repo quality, legal/compliance      | §10, §11 + docs/ASSETS.md; WH-15                 |

## 13. Bro re-review of v3.1 — WH-11..WH-17 disposition (v3.2)

Bro verdict on v3.1: **8.7/10, conditional approval** — engineering and
design direction approved, no redesign; one focused refinement pass.
Qualitative scores: technical 96, brand 88, desktop UI 88, mobile UI 83
(provisional), consistency 85, conversion 90, repo 94, authenticity 60.

| ID    | Claim                                             | Status  | Resolution / evidence                                                                                                                                                      |
| ----- | ------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WH-11 | Gallery battle-ropes photo captioned "deadlift"   | Done    | Caption/alt/aria/lightbox corrected; all 9 photos audited vs actual content, ambiguous kettlebell/curl captions genericised; validator blocks "deadlift"                   |
| WH-12 | Floating WhatsApp overlaps desktop cards          | Done    | Floating button removed entirely (HTML/CSS/JS); header Enquire + mobile sticky bar remain; validator guard                                                                 |
| WH-13 | Calculator keeps stale results/share link on edit | Done    | Any input edit hides results + preview + share link until recalculated; fingerprint logic unit-tested (58 tests)                                                           |
| WH-14 | Calculator not professionally validated           | Partial | Reframed as rough estimates (standard formulas, not personalised/medical advice, confirm with qualified professional); professional validation still pending — not claimed |
| WH-15 | Docs conflicting IDs / outdated evidence          | Done    | WH numbering unified to Bro IDs; QUALITY/checklist/screenshots README/ASSETS/RUNBOOK/README synchronised to v3.2 evidence                                                  |
| WH-16 | Desktop first-view hierarchy / strip below fold   | Done    | Hero min-height leaves strip room at 1363×936, athlete right + left gradient, slogan removed, gutters fluid 18/27/48px, container 1320px, headings 30–56px                 |
| WH-17 | Page length / content repetition                  | Done    | Membership text trimmed, FAQ duplicates (timings/location) removed incl. schema, rating repetition cut to header/hero/reviews, training grid balanced 4×2                  |

Mobile Lighthouse CI (WH-08 remainder): `.lighthouserc.mobile.json`
(Perf ≥0.90, A11y ≥0.95, SEO 1.0, BP ≥0.75 documented). First CI
run failed Perf 0.74 / CLS 0.2607 (late Google Fonts swap wrapping
hero headline 3→2 lines). v3.3 self-hosts fonts + metric fallbacks

- reserved heights; local LHCI mobile CLS 0.0042, Perf 0.94;
  320px overflow and hero-meta stacking also fixed. CI re-run pending
  parent push (woff2 binaries need web upload).

## Summary counts

75 checklist items (§1–§11). Recount after v3.2 deploy + screenshot
recapture. External blockers: owner content, calculator professional
validation, real-device/screen-reader checks, Bro v3.2 re-review.
Technical vs authenticity scored separately in docs/QUALITY.md.

## 14. External review #2 (7.6/10) — v4.0.0 disposition

Full table: docs/reviews/2026-12-17-external-review-2.md.

| Item                                                           | Status      | Evidence / blocker                                                                 |
| -------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------- |
| Page length consolidation (15 → 11 sections)                   | Done (code) | HTML 117.4 → 77.7 kB, DOM ≈922 → ≈646; live pixel height re-measure pending parent |
| Hero CTA/glow/crop/meta                                        | Done        | Get Membership Fees CTA, glow halved, mobile crop, validator guards                |
| Navbar simplification + scrollspy                              | Done        | Rating block removed; aria-current active indicator                                |
| Direct gym-voice copy                                          | Done        | Validator blocks listing-analysis phrases                                          |
| Membership panel + chips                                       | Done        | No implied plans/prices                                                            |
| Combined enquiry/visit form                                    | Done        | src/lib/combinedForm.ts + 10 tests; Sunday/elapsed preserved                       |
| Calculators collapsed                                          | Done        | Closed-by-default Fitness Tools details; 18+ safety kept                           |
| Self-hosted images                                             | Done (code) | 20 WebP, 731 KB, CSP img-src self; binaries need web upload                        |
| SEO title/description/ExerciseGym                              | Done        | Validator checks title + schema types                                              |
| Telugu WhatsApp link                                           | Done        | Contact + footer; full toggle Blocked on native review                             |
| Real photos/pricing/trainers/trial/domain/Search Console/video | Blocked     | Owner inputs — never fabricated                                                    |
| Screenshots recapture                                          | Partial     | Existing shots predate v4; recapture after deploy                                  |
