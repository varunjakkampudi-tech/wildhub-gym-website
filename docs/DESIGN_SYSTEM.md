# WILDHUB Gym — Design System (v6)

Single reference for palette, spacing, type and motion. Source of truth in
code: `src/styles/tokens.css` (cascade layer `tokens`); this document
explains the rules behind the values. If the two disagree, the code wins
and this file gets fixed in the same change.

## Palette

| Token           | Value                     | Role                                            |
| --------------- | ------------------------- | ----------------------------------------------- |
| `--bg`          | `#080808`                 | Page background                                 |
| `--bg-raised`   | `#101010`                 | Raised bands / header                           |
| `--bg-card`     | `#161616`                 | Cards, panels                                   |
| `--line`        | `#292929`                 | Hairline borders, dividers                      |
| `--line-strong` | `rgb(245 245 245 / 0.28)` | Emphasised borders, focus-adjacent outlines     |
| `--text`        | `#f5f5f5`                 | Primary text (18.6:1 on `--bg`)                 |
| `--muted`       | `#b5b5b5`                 | Secondary text (9.9:1 on `--bg`, 8.9:1 on card) |
| `--volt`        | `#ccff00`                 | Brand accent — see discipline rule below        |
| `--volt-deep`   | `#9ccc00`                 | Accent hover/pressed depth                      |
| `--on-volt`     | `#080808`                 | Text on volt (16.9:1)                           |
| `--danger`      | `#ff9a8a`                 | Form errors (9.7:1 on `--bg`)                   |
| `--whatsapp`    | `#25d366`                 | WhatsApp actions only                           |

Rules:

- **Lime discipline (~5%):** volt is reserved for primary actions, selected
  states and key words. Borders and icons are neutral greys. If everything
  glows, nothing converts.
- **WhatsApp green** appears only on WhatsApp actions — never as a general
  success/brand colour.
- Every text pair must compute to **WCAG 2.2 AA** or better before it
  ships; ratios for current pairs are recorded in `tokens.css`.
- No new colours without a token. No raw hex in component CSS.

## Spacing & layout

| Token             | Value                         | Use                                 |
| ----------------- | ----------------------------- | ----------------------------------- |
| `--section-space` | `clamp(2.5rem, 5vw, 3.75rem)` | Vertical rhythm between sections    |
| `--card-gap`      | `clamp(1rem, 2vw, 1.75rem)`   | Grid gaps                           |
| `--page-padding`  | `clamp(1rem, 4vw, 3rem)`      | Page gutter                         |
| `--container`     | `82.5rem` (1320px)            | Max content width                   |
| `--radius`        | `1.1rem`                      | Cards, inputs                       |
| `--radius-lg`     | `1.6rem`                      | Panels, hero media                  |
| `--header-h`      | `5rem`                        | Sticky header; anchor scroll-margin |

- Grid tracks that can contain long words use `minmax(0, 1fr)` with
  `min-width: 0` items — this is the 320px no-overflow rule (v3.3).
- Touch targets ≥ 44px (chips, summary, filters, buttons).
- Focus-visible: 3px volt outline, never removed without replacement.

## Typography

- **Anton** (display, single weight, self-hosted woff2) for headings and
  the hero; **Manrope** for body/UI. Metric-matched local fallbacks in
  `src/styles/fonts.css` prevent swap shift — do not reintroduce Google
  Fonts (v3.3 CLS incident: late swap rewrapped the hero, CLS 0.2607).
- Fluid scale tokens `--step--1` … `--step-3`; hero `--step-hero`
  `clamp(3.25rem, 1.5rem + 7.6vw, 8rem)` on desktop.
- **Hero mobile rule (v5):** below the mobile breakpoint the nowrap hero
  lines size at **12.7vw**, so the longest line fits a 320px viewport
  without clipping or wrapping. Guarded two ways: the validator requires
  `12.7vw` in built CSS, and `npm run test:geometry`
  (`scripts/check-text-fit.mjs`) measures rendered glyph rects at
  320/360/375/390/412/430px in headless Chrome. Changing hero copy or the
  display font requires re-running the geometry test.
- Body text ≥ 16px / 1.55 line-height; paragraphs capped ≈ 60ch.
  Uppercase is for headings/eyebrows, not body copy.

## Motion

- **No infinite animation.** No pulse, sweep, Ken Burns, tilt or parallax
  (removed v3.1, item 06).
- Allowed: one-shot hero entrance and transform-only scroll reveal.
  Content is never hidden waiting for JS — reveal enhances, it does not
  gate (no-JS and slow-network visitors see everything).
- `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` for all transitions.
- `prefers-reduced-motion` disables entrance/reveal motion entirely.

## Imagery in the system

Training-zone visuals follow [IMAGE_GUIDELINES.md](IMAGE_GUIDELINES.md):
described generically by zone/equipment, never presented as the real gym, size
budgets enforced by the validator. Real photography is optional (owner,
2026-12-17).

## Content presentation (v6 owner decisions)

Membership price **₹2,000/month, negotiable** is presented as the single
approved figure — never as a plan table with invented tiers. Standard
amenities and certified trainer guidance use the approved wording only;
trial is an enquiry action, never a "free trial" badge or banner. Price
and trial copy must stay within the same type/colour discipline as the
rest of the system (volt for the primary action, not for price hype).
