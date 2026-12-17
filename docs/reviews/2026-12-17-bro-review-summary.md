# Bro (ChatGPT) independent review — summary

Date: 2026-12-17. Conversation: https://chatgpt.com/c/6b23a6f1-46f4-83ec-b6b0-fb7c9d323b8b
Scope note: Bro inspected the **v2** live site + repo screenshots/source.
The v3 reference redesign was implemented in parallel and already addresses
several findings (header/nav, hero composition, feature strip replacing
marquee, badge/stat consolidation, video removal, Enquire on WhatsApp,
Open Now pill).

## Key findings (WH-01…WH-10)

- WH-01 Hero CTAs below desktop fold (v2) — addressed in v3, verify 1280×720.
- WH-02 Hamburger missing in mobile screenshot — **incorrect**: visible in
  v2/v3 mobile screenshots; verify 320–430px anyway.
- WH-03 Calculator accepts age 10 with adult calculations — valid P0.
  Fix: adults 18+ only.
- WH-04 No-JS form native GET privacy leakage — valid P0.
  Fix: forms enabled only after JS init + noscript contact fallback.
- WH-05 Membership cards imply unconfirmed plans/benefits — valid P1.
  Fix: enquiry-question framing.
- WH-06 Infinite motion / scroll-reveal hiding content — valid P1.
  Fix: remove pulse/sweep/ken-burns/tilt; reveal never hides content.
- WH-07 Footer "no cookies" vs Pexels third-party cookie — valid P1.
  Fix: accurate privacy notice + click-to-load map.
- WH-08 Lighthouse CI thresholds below live scores — partially valid.
  Fix: raise Performance/SEO gates; Best Practices documented platform limit.
- WH-09 Visit form accepts elapsed slot today — valid P1. Fix + Sunday slots.
- WH-10 Static content/config/validator not single-source — valid P2,
  documented; conditional validation when owner content is approved.

## Other accepted recommendations

- Remove self-serving aggregateRating structured data (keep visible 5.0/43).
- Rename Trainers → Training Guidance until profiles exist.
- Dedupe stock imagery across training/gallery.
- Compact opening-hours display.
- Asset licence inventory + operational runbook.
- Mobile + desktop CI gates; budgets documented in QUALITY.md.
- Backend/database/auth/payments: N/A for static marketing site (agreed).

## Bro's qualitative scores (v2, not measurements)

Technical foundation 92, brand 76, desktop UI 73, mobile UI 65,
consistency 75, conversion UX 78, repo professionalism 91, authenticity 60.
