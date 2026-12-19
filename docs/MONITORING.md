# Monitoring — WILDHUB Gym website (free)

Two free layers. Layer 1 needs no account and is already in the
repo; layer 2 is optional and takes two minutes with a free
account the owner controls.

## Layer 1 — GitHub scheduled health check (in repo)

- Workflow: `.github/workflows/health.yml`
- Runs every 6 hours and on demand (Actions → Health check →
  Run workflow).
- Script: `scripts/health-check.mjs` — checks the homepage,
  `sitemap.xml` and `robots.txt` return HTTP 200 with expected
  content. Run it locally any time:

  ```bash
  node scripts/health-check.mjs
  # or against another URL:
  node scripts/health-check.mjs https://example.com/
  ```

- A failure shows as a red run in the Actions tab. Note:
  GitHub disables scheduled workflows in forks and after long
  repository inactivity; the manual run button always works.

## Layer 2 — UptimeRobot free (optional, owner account)

1. Create a free account at uptimerobot.com (owner's email, so
   alerts go to the owner — do not use a developer account).
2. Add monitor → HTTP(s) → URL:
   `https://varunjakkampudi-tech.github.io/wildhub-gym-website/`
   (update to the custom domain after migration).
3. Interval 5 minutes (free tier), alert contact = owner email.
4. Optional second monitor for `sitemap.xml` on the same base.

No paid plan is needed for a single static site.

## Browser compatibility

Automated gates run in Chromium. Safari (WebKit) and Firefox
engines are not available in the current local/CI environment,
so they are verified by code audit plus the device protocol in
[DEVICE_VERIFICATION.md](DEVICE_VERIFICATION.md):

- Cascade layers (`@layer`): supported Safari 15.4+ / Firefox
  97+. Older engines ignore layered rules — content remains in
  the HTML and readable, styling degrades.
- `backdrop-filter`: `-webkit-` prefix included for Safari;
  every glass surface also has a semi-opaque background, so the
  page stays readable where blur is unsupported.
- `100svh`: `100vh` fallback declared first.
- Native `<dialog>` lightbox: feature-detected
  (`typeof dialog.showModal === 'function'`); gallery images
  remain visible and linked without it.
- `IntersectionObserver` / `ResizeObserver`: feature-detected;
  reveal animations simply do not run where unsupported.
- No `:has()`, container queries, `color-mix()` or view
  transitions are used.

Manual pass (5 minutes each, record date + version in
DEVICE_VERIFICATION.md): open the live site in Safari and
Firefox, check hero fits, menu opens, gallery lightbox opens
and closes, enquiry form interest switch works, sticky
Call/Chat/Directions bar shows on a narrow window, and no
horizontal scrolling at any width.
