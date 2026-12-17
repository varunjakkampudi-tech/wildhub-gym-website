# WILDHUB Gym — Website

> **Train wild. Stay consistent.**
> Premium static website for **WILDHUB Gym**, Chinnamiram (Bhimavaram) — a 5.0★ rated fitness
> center near SRKR Engineering College. Built to convert visitors into WhatsApp enquiries:
> one tap from anywhere on the page reaches the gym.

[![CI](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/ci.yml/badge.svg)](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/ci.yml)
[![Deploy](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/deploy.yml/badge.svg)](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/deploy.yml)
[![Lighthouse](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/lighthouse.yml)
[![Visual regression](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/visual.yml/badge.svg)](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/visual.yml)
![Version](https://img.shields.io/badge/version-6.2.0-c8f31d)
![Tests](https://img.shields.io/badge/unit%20tests-88-success)
![Lighthouse target](https://img.shields.io/badge/Lighthouse-target%20100-success)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-c8f31d)
![No trackers](https://img.shields.io/badge/trackers-none-success)

**Live site:** https://varunjakkampudi-tech.github.io/wildhub-gym-website/
**Gym:** 3rd Floor, Chanti Raju Plaza, Near SRKR Engineering College, Chinnamiram,
Andhra Pradesh 534204 · [Google Maps](https://maps.app.goo.gl/PtAR417tgR9iRo4Q8?g_st=ic) ·
Call/WhatsApp **+91 98488 84752** · Membership **₹2,000/month, negotiable**
(owner-provided 2026-12-17)

![WILDHUB Gym website — desktop](docs/screenshots/desktop-home.jpg)

> Screenshots recaptured 2026-12-17 (v6.2 design, local production build).
> CI also captures 8 viewports per run and pixel-diffs 7 committed
> baselines in `tests/screenshots/` (Visual regression workflow).

| Tablet                                      | Mobile                                      |
| ------------------------------------------- | ------------------------------------------- |
| ![Tablet](docs/screenshots/tablet-home.jpg) | ![Mobile](docs/screenshots/mobile-home.jpg) |

## Why this stack

A single-page marketing site does not need a UI framework. This project uses
**Vite + strict TypeScript + modular vanilla components + modern CSS** (cascade layers,
custom properties, fluid type) and ships **zero runtime dependencies** — the entire JS
payload is a few KB, which is how the Lighthouse 100 target is met honestly rather than
by tuning a framework. Content is static HTML (SEO + works with JS disabled); TypeScript
only _enhances_ it. If the gym later needs bookings/accounts, the pure logic layer
(`src/lib`, `src/config`) ports unchanged into React/Next — see
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

**Typography:** Anton (condensed poster display — gym-wall energy, single weight, tiny
download) paired with Manrope (humanist, highly legible body text). Anton was kept over
Barlow Condensed/Oswald in v2: it is more distinctive at hero sizes, needs only one
weight file, and pairs with Manrope without a third family. Brand palette:
`#0A0A0A` background, `#181818` surface, `#C6FF00` accent, `#F5F5F5` text —
all text pairs computed at WCAG AA or better (see `src/styles/tokens.css`).
Custom claw-W logo mark in nav, footer and favicon; WILDHUB / Fitness Club ·
Chinnamiram lockup.

## Architecture

```mermaid
flowchart LR
  Visitor[Visitor] --> Pages[GitHub Pages static site]
  Pages --> HTML[Static HTML: SEO, JSON-LD, sections]
  Pages --> TS[TypeScript enhancements]
  TS --> Config[src/config/gym.ts verified facts]
  TS --> Lib[src/lib pure logic]
  Lib --> WA[WhatsApp handoff]
  Lib --> Maps[Google Maps directions]
  Lib --> Tel[Call link]
```

## Enquiry flow

```mermaid
flowchart TD
  A[Choose interest] --> B{Interest type}
  B -->|Membership| C[Fee message with 2000 INR per month]
  B -->|Visit| D[Pick date and slot]
  B -->|Trial| E[Trial enquiry, no free promise]
  B -->|Training or student| F[Plan enquiry]
  C --> G[Validate form]
  D --> G
  E --> G
  F --> G
  G -->|Valid| H[Open WhatsApp with prepared message]
  G -->|Invalid| I[Inline errors]
  I --> A
```

## CI/CD flow

```mermaid
flowchart LR
  Push[Push to develop] --> Check[Format, typecheck, lint, 88 tests, build, validator]
  Check --> Visual[Geometry and screenshot regression]
  Check --> LH[Lighthouse gates]
  Visual --> Ready{Ready for production}
  LH --> Ready
  Ready -->|Sync to main| Deploy[GitHub Pages deploy]
  Deploy --> Live[Live site]
```

**Progress: 97% deployment-ready.** Remaining 3% is external sign-off:
real-device iOS/Android pass and final client approval. 100% is not
claimed until those complete.

## What's new in v6

Owner decisions recorded 2026-12-17 ([docs/OWNER_REQUIREMENTS.md](docs/OWNER_REQUIREMENTS.md))
are now published: **membership ₹2,000/month, negotiable** (owner-provided),
standard amenities (AC training floor, free weights & dumbbells, cable machines, benches, beginner-friendly guidance, certified trainer guidance, flexible early timings, near SRKR Engineering College, WhatsApp support) and certified trainer guidance approved, and a
**trial enquiry** path with **no free-trial promise** (availability/terms
confirmed by the gym on WhatsApp). A full Telugu interface is not required
(the Telugu WhatsApp enquiry link stays); YouTube/Instagram creation is
client-handled (no guessed handles linked); a custom domain is later/skipped.
Repo/SEO completion: CODEOWNERS, issue templates with blank issues disabled,
PR template, Dependabot (npm + GitHub Actions), workflows on current
Node 24 action majors with minimal per-job permissions and concurrency,
`sitemap.xml` (lastmod 2026-12-17), `robots.txt`, complete web manifest and
`humans.txt`. No `.github/FUNDING.yml`: this is a client business site with
no approved donation/sponsorship channel, so a funding button would imply
one that does not exist.

**Evidence (dated):** 88 unit tests; v5 verification 2026-12-17 — reviewer
9.4/10, headline right edges 288/322/335px at 320/360/375px, no horizontal
overflow 320–1440px, geometry gate 320–430px and screenshot pixel baselines
in CI ([docs/V5_VERIFICATION.md](docs/V5_VERIFICATION.md)); Lighthouse
PageSpeed 2026-12-17 (v3.1 build, labelled as such) mobile + desktop
100/100/100/100, mobile LCP 1.1s, CLS 0.008, TBT 0 — target stays 100 in
every category, CI gates are floors ([docs/PERFORMANCE_BUDGET.md](docs/PERFORMANCE_BUDGET.md)).

**Search Console:** VERIFIED 2026-12-17 via the owner Gmail account;
sitemap submitted (initial “Couldn't fetch” pending Google's first
read). V6 re-review: **9.6/10**, all six v5-open items closed.
V6.1 deep review: **9.7/10**, no release-blocking defect; v6.2.0 CTA
wording "Ask About Plans on WhatsApp".

## What's new in v5

v4 re-review (8.8/10) refinement: AI-generated hero/interior/membership
imagery (disclosed as AI-generated and labelled illustrative — it does not
show the real gym; real photos remain on Google Maps), hero headline sized
12.7vw on mobile so it fits 320px phones, membership panel/grid, shortened
meta description, hard image budgets with masters kept source-only, a
zero-dependency headless-Chrome geometry regression test
(`npm run test:geometry`, CI: visual.yml) measuring hero text fit at
320–430px, and new docs: [design system](docs/DESIGN_SYSTEM.md),
[image guidelines](docs/IMAGE_GUIDELINES.md),
[owner requirements](docs/OWNER_REQUIREMENTS.md),
[performance budget](docs/PERFORMANCE_BUDGET.md). Disposition V5-WH-01..49:
[docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) §15.
Independently verified 2026-12-17 on commit 535558a: reviewer score
9.4/10, CI/Deploy/Lighthouse/Visual geometry all green — see
[docs/V5_VERIFICATION.md](docs/V5_VERIFICATION.md).

## What's new in v3.2

Bro re-review refinement (8.7/10, conditional approval): gallery caption
fixed (battle ropes, was "deadlift"), floating WhatsApp removed (desktop
overlap; header Enquire + mobile sticky bar cover contact), calculator
results invalidated on any input edit and reframed as rough estimates
(not personalised advice; professional validation still pending), hero
composition/gutters/heading scale refined, training grid balanced 4×2,
membership/FAQ density trimmed, rating repetition reduced, mobile
Lighthouse CI gate added, docs synchronised. WH-11..WH-17 disposition:
[docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) §13.

## What's new in v3.1

Bro-review hardening: calculator adults-18+ gate with share preview, no-JS
form privacy (hidden-until-JS + noscript contact), elapsed-slot rejection,
membership reframed as enquiry questions, accurate privacy notice +
click-to-load map, schema aggregateRating removed, all infinite motion
removed, "Training Guidance" rename,
compact hours, [asset inventory](docs/ASSETS.md),
[runbook](docs/RUNBOOK.md), raised CI thresholds.

## What's new in v3

Reference-design redesign (2026-12-17): black header with Training dropdown,
live Open Now pill, Google 5.0/43 rating block and Enquire on WhatsApp;
italic condensed hero with battle-ropes imagery, Start Your Journey /
Book a Visit CTAs and rating row; four-item feature strip. All v2 features
retained. Full status tracking: [docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md).

## What's new in v2

Cinematic conditional-video hero with trust bar · custom brand identity ·
interactive training goal filters · gallery with accessible lightbox ·
trainer-guidance section · review carousel · membership comparison table ·
BMI + daily-calorie calculators · hours-aware book-a-visit form ·
HealthClub + FAQPage schema · owner-content config slots (photos, pricing,
trainers, transformations, Instagram, trial) that stay hidden until the gym
supplies real content. See [CHANGELOG.md](CHANGELOG.md) and the honest
scorecard in [docs/QUALITY.md](docs/QUALITY.md) — technical completion vs
business-content authenticity are scored separately there.

## Features

- **Live Open Now / Closed pill** — computed in `Asia/Kolkata` regardless of visitor
  timezone, refreshed every minute; today's row highlighted in the hours table.
- **WhatsApp everywhere** — header Enquire button, membership cards with
  intent-specific prefilled messages, mobile sticky Call / WhatsApp / Directions bar.
- **Enquiry builder** — validated form (name, goal, preferred time) that composes a
  ready-to-send WhatsApp message. Nothing is stored or submitted by the site.
- **Reviews carousel** — 5.0 rating, 43 reviews, mention themes and paraphrased member
  reviews from the public Google listing.
- **Calculators + book-a-visit** — BMI/TDEE estimates and hours-aware visit
  requests, both pure tested logic handing off to WhatsApp; nothing stored.
- **Motion** — subtle one-shot hero entrance + transform-only scroll reveal;
  no infinite animation, disabled under `prefers-reduced-motion`, and
  content is never hidden without JS.
- **SEO complete** — meta/OG/Twitter, canonical, JSON-LD `HealthClub` schema with
  verified facts only, `sitemap.xml`, `robots.txt`, branded `404.html`, web manifest.
- **Accessibility** — semantic landmarks, skip link, focus-visible rings, aria labels,
  inline form errors with `aria-describedby`, AA-checked colour pairs.
- **Security/privacy** — strict CSP meta (`img-src 'self' data:`; fonts and
  images self-hosted, map click-to-load), `rel="noopener noreferrer"`, no
  first-party cookies/analytics, no secrets.
- **Fact discipline** — only owner-approved facts are stated: ₹2,000/month
  negotiable, standard amenities, certified trainer guidance, trial enquiry
  with no free promise (2026-12-17). Everything else routes to WhatsApp. A
  post-build validator fails CI if copy drifts from verified facts. See
  [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md).

## Tech stack

| Layer    | Choice                                                                                                                                       |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Build    | Vite 6 (relative base — works on Pages sub-path, custom domain, local)                                                                       |
| Language | TypeScript (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)                                                                |
| UI       | Static HTML + vanilla TS enhancement modules, modern CSS `@layer` architecture                                                               |
| Tests    | 88 Vitest unit tests (open-now, WhatsApp, validation, calculators, booking, filters, config) + headless-Chrome geometry/screenshot gates     |
| Quality  | ESLint flat config + Prettier + custom content validator                                                                                     |
| CI/CD    | GitHub Actions: CI + Lighthouse + visual gates, Pages deploy (`actions/deploy-pages@v5`); current Node 24 action majors, minimal permissions |
| Hosting  | GitHub Pages (static, zero server cost)                                                                                                      |

## Getting started

```bash
nvm use            # Node 22 (engines: >=20)
npm ci             # or npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script                  | Purpose                                                         |
| ----------------------- | --------------------------------------------------------------- |
| `npm run dev`           | Vite dev server                                                 |
| `npm run build`         | Typecheck + production build to `dist/`                         |
| `npm run preview`       | Serve the production build locally                              |
| `npm run typecheck`     | `tsc --noEmit` (strict)                                         |
| `npm run lint`          | ESLint + Prettier check                                         |
| `npm run format`        | Prettier write                                                  |
| `npm test`              | Vitest unit tests                                               |
| `npm run validate`      | Post-build fact/SEO/asset/budget gate                           |
| `npm run test:geometry` | Hero text-fit geometry, 320–430px (needs Chrome; `CHROME_PATH`) |
| `npm run check`         | **All gates** — run before every push                           |

## Project structure

```
├── index.html              # Complete static page (SEO, JSON-LD, all sections)
├── public/                 # favicon, OG card, manifest, robots, sitemap, 404
├── src/
│   ├── config/gym.ts       # Single source of truth: verified gym facts + hours
│   ├── lib/                # Pure logic: open-now, WhatsApp links, validation
│   ├── ui/                 # Enhancement modules: nav, reveal, form, status
│   ├── styles/             # tokens → base → layout → components → animations
│   └── main.ts             # Composition root
├── tests/                  # Vitest unit tests for lib + config
├── scripts/                # validate.mjs (fact/budget gate), check-text-fit.mjs (geometry), serve-dist.mjs
├── docs/                   # Architecture, content guide, quality scorecard, screenshots/
└── .github/                # CI, Pages deploy, Dependabot, templates
```

## Deployment

Push to `main` → GitHub Actions runs `npm run check`, then publishes `dist/` to GitHub
Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**.
Asset base defaults to relative (`./`), so the same build works at
`/<repo>/`, on a custom domain, or from a local preview. Override with
`VITE_BASE=/path/` only if absolute asset URLs are ever required (see `.env.example`).

### Branch model

- `develop` — the only working branch; all changes land here first.
- `main` — production/deployment only; always in sync with ready work;
  GitHub Pages deploys from `main` only.
- Sync rule: promote `develop` to `main` only when checks are green and
  the work is ready to go live. No feature branches.

## Editing content

Read [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) first: which facts are verified
(including the owner-approved ₹2,000/month negotiable price, amenities,
certified trainer guidance and trial-enquiry wording), where each lives
(`src/config/gym.ts` for logic, `index.html` for copy), and why anything
beyond the approved facts must never be guessed. The validator catches
drift between the two.

## Known limitations (owner items only)

Everything engineering-controlled for v6 is done (see
[docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) §17). What
remains needs the owner/client, and nothing on this list may be fabricated:

- [ ] Final client approval of the live site
- [ ] Real-device pass (iOS Safari + Android Chrome)
- [ ] Custom domain — later/skipped by owner decision (2026-12-17);
      GitHub Pages URL meanwhile, security headers wait with the domain
- [ ] YouTube/Instagram — client handles account creation; links added
      only from client-supplied official URLs
- [ ] Real gym photography — optional; disclosed AI-generated illustrative
      imagery meanwhile, real photos linked via Google Maps

Done and evidenced: 88 unit tests, geometry (320–430px) + screenshot
pixel-regression gates, Lighthouse CI gates with a 100 target (dated
PageSpeed evidence above), PNG OG image (1200×630), README screenshots
(recaptured v6.2, 2026-12-17; CI pixel-diffs 7 baselines).

## License

[MIT](LICENSE). Gym name, reviews and listing facts belong to their respective owners.
Illustrative imagery: AI-generated visuals, disclosed on-site — they do
not show the real gym (real photos are on Google Maps); see
[docs/ASSETS.md](docs/ASSETS.md).
