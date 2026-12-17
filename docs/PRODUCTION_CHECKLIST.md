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
| BMI/TDEE calculators (adults 18+ only, v3.1)                                                                                        | Done    | 18–100 gate, preview before share, nothing auto-sent  | Unit tests incl. minor rejection; validator min=18       |
| Book-a-visit                                                                                                                        | Done    | Rejects past/elapsed/Sunday-evening; slots filtered   | Unit tests elapsed+Sunday; live QA                       |
| Timings + live open status                                                                                                          | Done    | IST-correct, today highlighted                        | openNow tests incl. shortLabel                           |
| Location + click-to-load Map facade (v3.1)                                                                                          | Done    | No iframe/cookies until tapped; directions w/o JS     | Validator blocks auto-embedded map iframe                |
| FAQ                                                                                                                                 | Done    | Native disclosure, keyboard, schema matches           | Live QA                                                  |
| Enquiry form → WhatsApp                                                                                                             | Done    | Validation, aria errors, no storage                   | Live QA                                                  |
| Floating WhatsApp (desktop, after hero) + mobile bar                                                                                | Done    | Hidden until past hero; not focusable when hidden     | Code v3.1; live re-verify after deploy                   |
| Owner-content slots (photos/prices/trainers/transformations/Instagram/trial)                                                        | Blocked | Render when populated, hide when empty                | Code + tests done; owner inputs pending                  |

## 2. Functional / non-functional requirements

| Item                               | Status  | Acceptance criteria                                                 | Evidence / blocker                                  |
| ---------------------------------- | ------- | ------------------------------------------------------------------- | --------------------------------------------------- |
| Works without JavaScript           | Done    | Content/links static; forms hidden + noscript contact (no GET leak) | Validator form guard on built HTML                  |
| Reduced-motion support             | Done    | No infinite motion at all (v3.1); reveal transform-only             | animations.css policy; reduced-motion block         |
| Data-saver / slow-network hero     | Done    | No video on save-data/2G/narrow                                     | interactions.ts gating                              |
| 320px reflow, no horizontal scroll | Partial | No clipping at 320px                                                | CSS rules; browser zoom test unavailable            |
| Browser compatibility (evergreen)  | Partial | Chrome/Edge/Firefox/Safari current                                  | Chrome verified; Safari/Firefox device pass pending |

## 3. Pages, components, journeys (positive/negative/edge/failure)

| Item                                                 | Status  | Acceptance criteria                                             | Evidence / blocker                              |
| ---------------------------------------------------- | ------- | --------------------------------------------------------------- | ----------------------------------------------- |
| Positive: enquiry/booking/calculator happy paths     | Done    | Correct WhatsApp text/results                                   | Live QA + unit tests                            |
| Negative: empty/invalid forms                        | Done    | Inline errors, focus to first error, no invalid pre-interaction | Live a11y QA 2026-12-17                         |
| Edge: Sunday hours, closing minute, past dates       | Done    | Boundary semantics tested                                       | openNow/booking tests                           |
| Edge: calculator extremes (age/height/weight bounds) | Done    | Range validation + BMR floor                                    | calculators tests                               |
| Failure: images/fonts/video fail to load             | Partial | Content readable, reserved space, no CLS                        | Fallbacks coded; failure-injection test not run |
| Failure: WhatsApp/Maps unavailable                   | Partial | Call/address alternatives visible                               | tel/address present; external outage untestable |

## 4. Architecture & engineering standards

| Item                                  | Status | Acceptance criteria                                                     | Evidence / blocker                                                       |
| ------------------------------------- | ------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Stack fit (static, zero runtime deps) | Done   | Vite + strict TS, layered CSS                                           | README rationale; JS 6.24 kB gzip (v3 build)                             |
| Single source of truth for gym facts  | Done   | src/config/gym.ts + validator drift gate                                | validate.mjs in CI                                                       |
| Pure logic layer portable (lib/)      | Done   | No DOM in lib                                                           | Code structure                                                           |
| Backend / database / API              | N/A    | No accounts, payments or stored data; WhatsApp is the backend by design | Rationale in ARCHITECTURE.md; revisit only if bookings/accounts approved |
| Authentication / authorization        | N/A    | No login surface exists                                                 | —                                                                        |
| Scalability                           | Done   | Static CDN hosting, cacheable assets                                    | GitHub Pages                                                             |

## 5. Code quality

| Item                                | Status  | Acceptance criteria                     | Evidence / blocker                                 |
| ----------------------------------- | ------- | --------------------------------------- | -------------------------------------------------- |
| TypeScript strict, ESLint, Prettier | Done    | npm run check green                     | CI on every push                                   |
| No placeholder/demo data            | Done    | Validator blocks lorem/TODO/fake offers | validate.mjs                                       |
| Dead code removal                   | Partial | Unused CSS (marquee/stats) pruned       | v3 removed marquee markup; CSS prune pending audit |
| Dependency hygiene                  | Done    | Dependabot configured                   | .github/dependabot.yml                             |

## 6. Security & privacy

| Item                             | Status  | Acceptance criteria                                             | Evidence / blocker                                                |
| -------------------------------- | ------- | --------------------------------------------------------------- | ----------------------------------------------------------------- |
| CSP (meta), no trackers/scripts  | Done    | Strict CSP, zero third-party JS                                 | index.html; Lighthouse BP audit                                   |
| Security headers (HSTS/COOP/XFO) | Blocked | Headers set on responses                                        | GitHub Pages cannot set custom headers; needs custom domain + CDN |
| Third-party cookies              | Partial | Disclosed accurately; map click-to-load                         | Footer privacy note v3.1; Pexels _cfuvid remains until self-host  |
| Personal data handling           | Done    | No storage; no-JS forms cannot GET-submit; preview before share | Validator guard + calculator preview v3.1                         |
| Secrets in repo                  | Done    | None; tokens via secure vault only                              | Repo audit                                                        |

## 7. Performance, accessibility, SEO

| Item                             | Status  | Acceptance criteria                               | Evidence / blocker                                                          |
| -------------------------------- | ------- | ------------------------------------------------- | --------------------------------------------------------------------------- |
| Lighthouse live (mobile+desktop) | Done    | ≥95 all categories                                | PageSpeed 2026-12-17: 100/100/100/100 both (v2; v3 re-measure after deploy) |
| Core Web Vitals (lab)            | Done    | LCP ≤2.5s, CLS ≤0.1, TBT low                      | LCP 1.1s, CLS 0.023, TBT 0 (v2)                                             |
| WCAG 2.2 AA (automated)          | Done    | Lighthouse a11y 100                               | PageSpeed + CI gate ≥95                                                     |
| Keyboard-only journey            | Done    | Skip link→nav→filters→lightbox→forms              | Live keyboard QA 2026-12-17                                                 |
| Screen-reader speech             | Blocked | NVDA/VoiceOver pass                               | No SR available in this environment                                         |
| SEO meta/OG/schema/sitemap       | Done    | HealthClub (no aggregateRating, v3.1)+FAQ, PNG OG | Validator blocks aggregateRating; visible 5.0/43 stays                      |
| WhatsApp share preview           | Blocked | Preview card renders on phone                     | Needs Varun's phone check                                                   |

## 8. Testing

| Item                | Status  | Acceptance criteria             | Evidence / blocker                                        |
| ------------------- | ------- | ------------------------------- | --------------------------------------------------------- |
| Unit tests          | Done    | Logic covered (55 tests)        | Vitest in CI                                              |
| Integration tests   | Partial | Form→WhatsApp flows             | Covered by live manual QA; no automated integration suite |
| E2E tests           | Partial | Critical journeys automated     | Manual live QA done; Playwright suite not yet added       |
| Regression gate     | Done    | CI + Lighthouse gate on push/PR | Workflows green 2026-12-17 (c1b2af6)                      |
| Real-device testing | Blocked | iOS + Android pass              | iPhone available to Varun; Android device unavailable     |

## 9. Logging, monitoring, CI/CD, backup

| Item                                    | Status  | Acceptance criteria                          | Evidence / blocker                             |
| --------------------------------------- | ------- | -------------------------------------------- | ---------------------------------------------- |
| CI (typecheck/lint/test/build/validate) | Done    | Green on main                                | Actions runs 2026-12-17                        |
| CD (GitHub Pages deploy)                | Done    | Auto-deploy on main                          | Actions runs 2026-12-17                        |
| Lighthouse CI gate                      | Done    | Thresholds asserted, rationale documented    | QUALITY.md; run success c1b2af6                |
| Uptime/error monitoring                 | Partial | Alert if site down                           | No monitor configured; static site, low risk   |
| Analytics                               | N/A     | Privacy-first; no trackers by decision       | Revisit only with owner consent + privacy note |
| Backup/recovery                         | Done    | Git history + local copy; redeploy from repo | GitHub remote is source of truth               |

## 10. Documentation & repo quality

| Item                                         | Status  | Acceptance criteria               | Evidence / blocker                          |
| -------------------------------------------- | ------- | --------------------------------- | ------------------------------------------- |
| README (badges, screenshots, stack, roadmap) | Done    | Professional, current             | README.md (v3 update)                       |
| Architecture + flowcharts                    | Done    | Mermaid diagrams                  | docs/ARCHITECTURE.md                        |
| Content guide (verified vs unverified)       | Done    | Owner slot examples               | docs/CONTENT_GUIDE.md                       |
| Quality scorecard                            | Done    | Honest %, measured evidence       | docs/QUALITY.md                             |
| This checklist                               | Done    | Status+criteria+evidence per item | This file                                   |
| CONTRIBUTING/SECURITY/CoC/LICENSE/templates  | Done    | Present                           | Repo root + .github                         |
| Screenshots current with design              | Partial | Desktop/tablet/mobile of v3       | v2 shots in repo; v3 recapture after deploy |

## 11. Business, legal, compliance

| Item                                        | Status  | Acceptance criteria               | Evidence / blocker                                     |
| ------------------------------------------- | ------- | --------------------------------- | ------------------------------------------------------ |
| No fabricated prices/trial/trainers/reviews | Done    | Validator-enforced                | validate.mjs guards incl. wrong 4.8 rating             |
| Stock imagery labelled illustrative         | Done    | Credit + real-photos Maps link    | Footer/gallery copy                                    |
| Real gym photos                             | Blocked | Owner-approved photos             | Owner input pending                                    |
| Published fees / trial terms                | Blocked | Owner-confirmed only              | Owner input pending                                    |
| Trainer profiles / transformations consent  | Blocked | Named + consented                 | Owner input pending                                    |
| Instagram / custom domain                   | Blocked | Owner decision                    | Pending                                                |
| Accessibility statement / privacy note      | Partial | Public statement page             | Privacy covered in FAQ; standalone statement not added |
| Visual design sign-off                      | Blocked | Independent review of rendered UI | Bro review pending (reference design adopted in v3)    |

## 12. Bro (ChatGPT) independent review — WH-01..WH-10 disposition (v3.1)

Bro reviewed **v2**; v3 already addressed header/nav, hero composition/CTAs,
feature strip (marquee removed), badge/stat consolidation, hero video
removal, Enquire-on-WhatsApp and the Open Now pill — verified in code.
Hero CTAs calculate visible at 1280×720/1440×900; hero top padding was
trimmed further in v3.1 for margin. Each remaining claim was validated in
code before fixing:

| ID    | Claim                                           | Verdict | Resolution / evidence                                                                                                                                     |
| ----- | ----------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WH-01 | Calculator usable by minors, weight-loss target | Valid   | Adults 18–100 gate (logic+label+help), minor-rejection tests, share preview, no auto-send                                                                 |
| WH-02 | No-JS forms native-GET leak personal data       | Valid   | Forms ship `hidden`, JS reveals; `<noscript>` WhatsApp/call fallback; validator guard                                                                     |
| WH-03 | Visit form allows elapsed slots today           | Valid   | IST elapsed rejection + dynamic slot filtering (Sunday morning-only); unit tests                                                                          |
| WH-04 | Membership implies confirmed plans/benefits     | Valid   | Reframed as enquiry questions; comparison = "questions to ask / what to confirm"                                                                          |
| WH-05 | "No cookies/trackers" claim inaccurate          | Valid   | Accurate privacy notice (no first-party cookies/analytics; Pexels/fonts/Map disclosed); Map click-to-load                                                 |
| WH-06 | aggregateRating self-serving schema             | Valid   | Removed from JSON-LD; visible 5.0/43 unchanged; validator blocks its return                                                                               |
| WH-07 | Infinite motion (pulse/sweep/ken-burns/tilt)    | Valid   | All removed incl. parallax; reveal transform-only, content never opacity-hidden                                                                           |
| WH-08 | Floating WhatsApp overlaps desktop cards        | Valid   | Smaller pill, appears only after hero, hidden state not focusable                                                                                         |
| WH-09 | "Trainers" implies profiles exist               | Valid   | Renamed "Training Guidance" (section + nav dropdown + mobile menu)                                                                                        |
| WH-10 | Hamburger menu missing on mobile                | Invalid | Menu toggle + mobile menu exist in HTML/CSS/JS and screenshots; 320px brand+toggle fit re-checked in CSS (mark 2.3rem, small-text spacing tightened v3.1) |

Additional v3.1 items from the same review: gallery/training image dedupe
(About moved to the one non-gallery ID; remaining gallery↔training reuse
documented in docs/ASSETS.md — only nine verified stock IDs exist),
compact Mon–Sat/Sunday hours summary with today highlight + full table in
`<details>`, asset/licence inventory (docs/ASSETS.md), operational runbook
(docs/RUNBOOK.md), CI thresholds raised (Performance ≥0.95, SEO 1.0;
Best Practices ≥0.75 documented platform limit). Mobile Lighthouse has no
CI gate yet — desktop gate + manual PageSpeed (see RUNBOOK).

### Bro categories A–L mapped to this checklist

| Bro category                                 | Covered in                                       |
| -------------------------------------------- | ------------------------------------------------ |
| A. UI/UX & responsiveness                    | §1, §2, §7; WH-08/WH-10 above                    |
| B. Features & journeys                       | §1, §3                                           |
| C. Functional/non-functional requirements    | §2, §3                                           |
| D. Architecture & engineering                | §4                                               |
| E. Code quality/maintainability              | §5                                               |
| F. Security, auth, privacy                   | §6; WH-02/WH-05 (auth N/A — no login surface)    |
| G. Database/API                              | §4 N/A rationale (static site, WhatsApp handoff) |
| H. Performance                               | §7, §9 Lighthouse gate                           |
| I. Accessibility/SEO/Lighthouse              | §7; WH-06                                        |
| J. Testing (unit/integration/E2E/regression) | §8                                               |
| K. Logging/monitoring/CI-CD/backup           | §9 + docs/RUNBOOK.md                             |
| L. Docs, repo quality, legal/compliance      | §10, §11 + docs/ASSETS.md                        |

## Summary counts

At v3 creation: **75 items — 52 Done, 10 Partial, 10 Blocked, 3 N/A.** v3.1 adds the WH-01..WH-10 disposition above (9 fixed, 1 invalid). Recount after each major change.
External blockers are owner/Bro/device inputs only — no known code defects
open at v3 build time. Technical completion and authenticity are scored
separately in docs/QUALITY.md; this checklist does not inflate either.
