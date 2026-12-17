# Contributing

Thanks for helping improve the WILDHUB Gym website.

## Workflow

1. Branch from `main`.
2. `npm ci && npm run dev`
3. Make the change. Business rules go in `src/lib/` (pure, tested);
   facts go in `src/config/gym.ts` **and** `index.html` together.
4. `npm run check` must pass — typecheck, lint, tests, build, content validation.
5. Open a PR using the template; CI runs the same gates.

## Rules

- **Verified facts only** — read [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md).
  Never invent prices, offers, trainer names or amenities.
- **Accessibility is not optional** — semantic HTML, visible focus, AA contrast,
  `prefers-reduced-motion` respected, content visible without JS.
- **Performance budget** — no new runtime dependencies without discussion;
  lazy-load below-fold media.
- **Privacy** — no trackers, cookies or third-party scripts. External services
  are links/embeds only (WhatsApp, Google Maps, Pexels, Google Fonts).
