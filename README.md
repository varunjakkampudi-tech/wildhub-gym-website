# WILDHUB Gym — Website

> **Train wild. Stay consistent.**
> Premium static website for **WILDHUB Gym**, Chinnamiram (Bhimavaram) — a 5.0★ rated fitness
> center near SRKR Engineering College. Built to convert visitors into WhatsApp enquiries:
> one tap from anywhere on the page reaches the gym.

[![CI](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/ci.yml/badge.svg)](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/ci.yml)
[![Deploy](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/deploy.yml/badge.svg)](https://github.com/varunjakkampudi-tech/wildhub-gym-website/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-c8f31d)
![No trackers](https://img.shields.io/badge/trackers-none-success)

**Live site:** https://varunjakkampudi-tech.github.io/wildhub-gym-website/
**Gym:** 3rd Floor, Chanti Raju Plaza, Near SRKR Engineering College, Chinnamiram,
Andhra Pradesh 534204 · [Google Maps](https://maps.app.goo.gl/PtAR417tgR9iRo4Q8?g_st=ic) ·
Call/WhatsApp **+91 98488 84752**

<!-- Screenshot: add docs/screenshot.png (desktop hero) and docs/screenshot-mobile.png after first deploy. -->

## Why this stack

A single-page marketing site does not need a UI framework. This project uses
**Vite + strict TypeScript + modular vanilla components + modern CSS** (cascade layers,
custom properties, fluid type) and ships **zero runtime dependencies** — the entire JS
payload is a few KB, which is how the Lighthouse >90 budget is met honestly rather than
by tuning a framework. Content is static HTML (SEO + works with JS disabled); TypeScript
only _enhances_ it. If the gym later needs bookings/accounts, the pure logic layer
(`src/lib`, `src/config`) ports unchanged into React/Next — see
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

**Typography:** Anton (condensed poster display — gym-wall energy, single weight, tiny
download) paired with Manrope (humanist, highly legible body text). Dark charcoal +
electric volt theme with layered gradients, film grain and glass pills.

## Features

- **Live Open Now / Closed pill** — computed in `Asia/Kolkata` regardless of visitor
  timezone, refreshed every minute; today's row highlighted in the hours table.
- **WhatsApp everywhere** — floating chat button with pulse ring, membership cards with
  intent-specific prefilled messages, mobile sticky Call / WhatsApp / Directions bar.
- **Enquiry builder** — validated form (name, goal, preferred time) that composes a
  ready-to-send WhatsApp message. Nothing is stored or submitted by the site.
- **Reviews section** — 5.0 rating, 43 reviews, mention themes and paraphrased member
  reviews from the public Google listing.
- **Animation system** — hero entrance stagger, layered parallax, scroll reveal
  (IntersectionObserver), animated counters, marquee — all disabled under
  `prefers-reduced-motion`, and content is never hidden without JS.
- **SEO complete** — meta/OG/Twitter, canonical, JSON-LD `HealthClub` schema with
  verified facts only, `sitemap.xml`, `robots.txt`, branded `404.html`, web manifest.
- **Accessibility** — semantic landmarks, skip link, focus-visible rings, aria labels,
  inline form errors with `aria-describedby`, AA-checked colour pairs.
- **Security/privacy** — strict CSP meta (self + fonts + Pexels + Maps embed),
  `rel="noopener noreferrer"`, no cookies, no trackers, no secrets.
- **Fact discipline** — prices/trainers/classes are _not_ invented; unverified items
  route to WhatsApp. A post-build validator fails CI if copy drifts from verified
  facts. See [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md).

## Tech stack

| Layer    | Choice                                                                         |
| -------- | ------------------------------------------------------------------------------ |
| Build    | Vite 6 (relative base — works on Pages sub-path, custom domain, local)         |
| Language | TypeScript (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)  |
| UI       | Static HTML + vanilla TS enhancement modules, modern CSS `@layer` architecture |
| Tests    | Vitest (open-now edge cases, WhatsApp encoding, validation, config integrity)  |
| Quality  | ESLint flat config + Prettier + custom content validator                       |
| CI/CD    | GitHub Actions: CI quality gate + Pages deploy (`actions/deploy-pages`)        |
| Hosting  | GitHub Pages (static, zero server cost)                                        |

## Getting started

```bash
nvm use            # Node 22 (engines: >=20)
npm ci             # or npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script              | Purpose                                 |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Vite dev server                         |
| `npm run build`     | Typecheck + production build to `dist/` |
| `npm run preview`   | Serve the production build locally      |
| `npm run typecheck` | `tsc --noEmit` (strict)                 |
| `npm run lint`      | ESLint + Prettier check                 |
| `npm run format`    | Prettier write                          |
| `npm test`          | Vitest unit tests                       |
| `npm run validate`  | Post-build fact/SEO/asset gate          |
| `npm run check`     | **All gates** — run before every push   |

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
├── scripts/validate.mjs    # Build-content gate (facts, meta, assets)
├── docs/                   # Architecture + content guide
└── .github/                # CI, Pages deploy, Dependabot, templates
```

## Deployment

Push to `main` → GitHub Actions runs `npm run check`, then publishes `dist/` to GitHub
Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**.
Asset base defaults to relative (`./`), so the same build works at
`/<repo>/`, on a custom domain, or from a local preview. Override with
`VITE_BASE=/path/` only if absolute asset URLs are ever required (see `.env.example`).

## Editing content

Read [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) first: which facts are verified,
where each lives (`src/config/gym.ts` for logic, `index.html` for copy), and why prices
must never be guessed. The validator catches drift between the two.

## Roadmap

- [ ] Real gym photography (replace illustrative Pexels imagery with owner-approved photos)
- [ ] Published fee table — only after owner confirms prices
- [ ] Telugu language toggle
- [ ] Custom domain + PNG OG image (1200×630)
- [ ] Lighthouse CI budget gate in GitHub Actions

## License

[MIT](LICENSE). Gym name, reviews and listing facts belong to their respective owners;
illustrative photos via [Pexels](https://www.pexels.com).
