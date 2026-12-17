# Screenshots

Captured 2026-12-17 from the local production build (v5.1 design,
AI-generated illustrative imagery disclosed on-site) with headless
Chrome, fixed clock for deterministic open-status copy.

- `desktop-home.jpg` — 1440×900 desktop header + hero
- `tablet-home.jpg` — 768×1024 tablet hero
- `mobile-home.jpg` — 390×844 mobile hero + sticky Call/Chat/Directions bar
- `mobile-small-home.jpg` — 320×568 small-phone hero (headline fits, no clipping)

Pixel-regression baselines (PNG) live in `tests/screenshots/` and are
diffed in CI by `scripts/check-screenshots.mjs`; these JPGs are the
human-readable copies. Replace when real gym photography is added.
Keep each file < 500 KB.
