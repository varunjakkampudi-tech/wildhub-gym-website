# Operational Runbook

How to deploy, roll back, and update the WILDHUB Gym website safely.
Live: https://varunjakkampudi-tech.github.io/wildhub-gym-website/ ·
Repo: https://github.com/varunjakkampudi-tech/wildhub-gym-website

## Deploy

1. Make changes locally; run `npm run check` (typecheck, lint/format,
   unit tests, build, content validator). All must pass.
2. Push to `main`. GitHub Actions runs three workflows:
   - **CI** — typecheck · lint · test · build · validate.
   - **Deploy to GitHub Pages** — publishes `dist/` (relative base `./`).
   - **Lighthouse** — two jobs, 3 runs each, median asserted: desktop
     (`.lighthouserc.json`, Perf ≥0.95, A11y ≥0.95, SEO 1.0) and mobile
     (`.lighthouserc.mobile.json`, Perf ≥0.90, A11y ≥0.95, SEO 1.0);
     Best Practices ≥0.75 in both (documented platform limits — see
     docs/QUALITY.md). Live scores are also measured manually via
     PageSpeed Insights after significant changes.
3. Verify live: open the site (cache-bust with `?v=<commit>`), check hero
   CTAs, open-now pill, one WhatsApp link, and the changed section.

## Rollback

- Fastest: revert the bad commit on `main`
  (`git revert <sha>` then push) — CI/Deploy/Lighthouse rerun and Pages
  republishes the previous good build. No database or state to migrate;
  the site is fully static.
- If Actions itself is broken, the last successful Pages deployment keeps
  serving until a new deploy succeeds; fix the workflow, then push.
- Never force-push `main` to roll back: history is the audit trail.

## Update gym facts (phone, hours, address, rating)

Facts live in **two** places by design and must change together:

1. `src/config/gym.ts` — logic source of truth (open-now, WhatsApp,
   booking validation).
2. `index.html` static copy + JSON-LD — SEO/no-JS rendering.

`scripts/validate.mjs` fails the build if they drift (phone, Sunday
hours, rating text, etc.). After editing both, run `npm run check`, then
deploy as above. Only publish facts verified from the gym/owner — never
invent prices, trial offers, trainer names or discounts (validator
blocks known fabrication patterns; see docs/CONTENT_GUIDE.md).

## Add owner content (photos, fees, trainers, Instagram, trial)

Fill the typed slots in `src/config/gym.ts` (`OWNER_PHOTOS`,
`PRICING_PLANS`, `TRAINER_PROFILES`, `TRANSFORMATIONS` with consent,
`INSTAGRAM_URL`, `TRIAL_OFFER`) and mirror the copy in `index.html` in the
same change. Record new asset sources/licences in docs/ASSETS.md. If real
photos replace stock, update alt text/captions and remove "illustrative"
labelling only for the replaced images.

## Incidents

- **Site down / wrong content:** check Actions runs first; roll back as
  above. GitHub Pages status: https://www.githubstatus.com
- **WhatsApp links wrong number:** fix `whatsappNumber` in
  `src/config/gym.ts` + every `wa.me` href in `index.html` (validator
  checks the number), redeploy, tap-test one link.
- **Hours changed:** update `WEEK_HOURS`, static timings table/summary,
  JSON-LD `openingHoursSpecification`, FAQ copy — validator + booking
  tests will catch drift.
- **Lighthouse gate fails:** read the failing assertion in the run log.
  Fix real regressions; recalibrate a threshold only with measured
  evidence recorded in docs/QUALITY.md (as done for Best Practices).

## Routine checks

- Dependabot PRs: merge after CI green (globals/eslint majors: check
  changelog first).
- Quarterly: re-verify rating/review count and hours against the Google
  listing; re-run PageSpeed mobile + desktop; recount
  docs/PRODUCTION_CHECKLIST.md statuses.
