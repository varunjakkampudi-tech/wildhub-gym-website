# Operational Runbook

How to deploy, roll back, and update the WILDHUB Gym website safely.
Live: https://varunjakkampudi-tech.github.io/wildhub-gym-website/ ·
Repo: https://github.com/varunjakkampudi-tech/wildhub-gym-website

## Deploy

1. Make changes locally; run `npm run check` (typecheck, lint/format,
   unit tests, build, content validator). All must pass.
2. Push to `main`. GitHub Actions runs four workflows (current Node 24
   action majors, minimal per-job permissions, concurrency groups):
   - **CI** — typecheck · lint · test (90 unit tests) · build · validate.
   - **Deploy to GitHub Pages** — publishes `dist/` (relative base `./`);
     build job is read-only, deploy job holds only `pages: write` +
     `id-token: write`.
   - **Lighthouse** — two jobs, 3 runs each, median asserted: desktop
     (`.lighthouserc.json`) and mobile (`.lighthouserc.mobile.json`),
     both with floors ≥0.95 in every category and SEO 1.0. The target
     is **100 in every category**; CI thresholds are regression
     floors. Live scores are also measured manually via PageSpeed
     Insights after significant changes.
   - **Visual regression** — hero geometry 320–430px, responsive
     screenshot capture 320–1440px, pixel-diff vs committed baselines,
     accessibility gate (`npm run test:a11y`: axe, keyboard, zoom
     reflow) and end-to-end scenarios (`npm run test:e2e`).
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
deploy as above. Only publish facts verified from the gym/owner. The
owner-approved facts since 2026-12-17 are: membership **₹2,000/month,
negotiable**, standard amenities, certified trainer guidance, and trial
enquiry with **no free-trial promise**. Never invent other prices, plan
terms, discounts or trainer profiles (see docs/CONTENT_GUIDE.md and
docs/OWNER_REQUIREMENTS.md).

## Add owner content (photos, social links, future facts)

Fees/amenities/trainer guidance/trial enquiry are already decided
(2026-12-17, above). For anything new — real photos (optional),
client-supplied Instagram/YouTube URLs (client handles the accounts),
or future plan terms — fill the typed slots in `src/config/gym.ts` and
mirror the copy in `index.html` in the same change, only from
owner/client-supplied values. Record new asset sources/licences in
docs/ASSETS.md. If real photos replace the training-zone visual set, update
alt text/captions and remove "generic" labelling only for the
replaced images. A custom domain is later/skipped: when approved, add
DNS + HTTPS, update canonical/sitemap/robots/OG URLs and add CDN
security headers in the same change.

## Google Search Console (VERIFIED 2026-12-17 — owner Gmail)

Status: **VERIFIED 2026-12-17** via the owner Gmail account (HTML-file
method, `public/google2ac5b2cae5fd9afd.html` — keep it deployed;
removing it un-verifies the property). Sitemap submitted 2026-12-17;
Search Console initially showed "Couldn't fetch" pending Google's
first read — recheck the Sitemaps report until it flips to Success.
Google rating 5.0/43 re-verified on Maps 2026-12-17. Original
procedure (for reference / future custom domain):

1. Sign in to Google Search Console with the **owner Gmail** account.
2. Add a **URL-prefix property** for exactly
   `https://varunjakkampudi-tech.github.io/wildhub-gym-website/`
   (a Domain property needs DNS, which the github.io subdomain cannot
   provide; revisit if/when a custom domain is approved).
3. Verify ownership by one of the two prepared slots:
   - **HTML file (preferred):** download the `google<token>.html` file
     Search Console issues and commit it, unedited, to the `public/`
     root so it deploys at
     `https://varunjakkampudi-tech.github.io/wildhub-gym-website/google<token>.html`;
     deploy, confirm the URL loads, then click Verify. Keep the file
     deployed permanently (removing it un-verifies the property).
   - **HTML tag:** paste the exact
     `<meta name="google-site-verification" content="…">` tag Search
     Console issues into the `index.html` head (separate code change),
     deploy, then click Verify. Keep the tag in place.
     Use only the real token Google issues in that session — never a
     placeholder or a token from another property/account.
4. Submit the sitemap: Search Console → Sitemaps → enter `sitemap.xml`
   (full URL
   `https://varunjakkampudi-tech.github.io/wildhub-gym-website/sitemap.xml`,
   already referenced from `robots.txt`, lastmod 2026-12-17) → Submit.
5. Confirm the property reads the page (URL Inspection → Test live URL),
   then record the verification date/method here and in
   docs/PRODUCTION_CHECKLIST.md §17, and confirm the Google Business
   Profile hours/phone/photos still match the site.

## Repository organisation

- `.github/CODEOWNERS` routes review; issue templates (bug / content
  update / feature request) with blank issues disabled
  (`.github/ISSUE_TEMPLATE/config.yml`); PR template checklist.
- Dependabot: npm weekly (grouped minor/patch), GitHub Actions monthly.
  Review action-major bumps manually against release notes before
  merging (Node runtime changes have broken workflows before).
- No `.github/FUNDING.yml`, deliberately: this is a client business
  site with no approved donation/sponsorship channel, so a funding
  button would imply one that does not exist.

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

- Dependabot PRs: merge after CI green (globals/eslint and GitHub
  Actions majors: check changelog/release notes first).
- Quarterly: re-verify rating/review count and hours against the Google
  listing; re-run PageSpeed mobile + desktop; recount
  docs/PRODUCTION_CHECKLIST.md statuses.
