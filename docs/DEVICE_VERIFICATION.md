# Device verification protocol

**Status: Done — physical device tested by the owner on 2026-12-19**
(owner-reported; no device model, OS or browser details were
recorded, and none are claimed here). The protocol below remains as
the reference checklist for any future re-test.

Physical-device pass for the live site:
https://varunjakkampudi-tech.github.io/wildhub-gym-website/

Automated emulation (below) covers layout, accessibility and
enquiry logic. It does **not** replace this pass: native app
handoff, touchscreen swipe, the OS date picker and screen-reader
speech only exist on real hardware.

## Devices

- iPhone with current iOS Safari
- Android phone with current Chrome
- Record for each run: date, device model, OS version, browser
  version, network (Wi-Fi / mobile data), tester name.

## Steps and pass criteria (run on both devices)

1. **Load:** page opens fully, headline and ₹2,000/month price
   visible without sideways scrolling. _Pass:_ no horizontal
   scroll, no clipped headline at default text size.
2. **Sticky action bar:** tap **Call** (dialler opens with
   +91 98488 84752 — cancel, do not call), **Chat** (WhatsApp
   opens with a prepared message — do not send), **Directions**
   (Maps opens at the gym). _Pass:_ each opens the right app and
   returning shows the page unchanged.
3. **Gallery:** open a photo, swipe left/right through images,
   close with the ✕ and with the back gesture/button.
   _Pass:_ swipe moves one image at a time, close returns to the
   gallery position.
4. **Book a Visit:** choose the visit option, pick a date and
   time slot with the native picker, submit. _Pass:_ WhatsApp
   opens with the visit date/time in the prepared message
   (inspect, do not send); past dates/times cannot be chosen.
5. **Trial enquiry:** tap "Ask about a trial visit", submit.
   _Pass:_ WhatsApp message asks about a trial without promising
   a free session.
6. **Membership enquiry:** submit the membership form.
   _Pass:_ message includes ₹2,000/month negotiable wording.
7. **Share preview:** share the link into a WhatsApp chat with
   yourself. _Pass:_ preview card shows title, description and
   the 1200×630 image.
8. **Rotation and zoom:** rotate to landscape and back; set
   browser text size larger and reload. _Pass:_ layout adapts,
   nothing overlaps the sticky bar, all actions still tappable.
9. **Screen reader:** VoiceOver (iOS) / TalkBack (Android):
   swipe through hero, price, form labels and footer.
   _Pass:_ every control is announced with a clear name; form
   errors are announced when submitting empty.

## Evidence capture

For each device: screenshots of hero, gallery lightbox, visit
form with date picked, and each prepared WhatsApp message
(unsent). Note any failure with step number and screenshot, fix,
redeploy, and re-run only the failed steps plus step 2. Record
the outcome and date in PRODUCTION_CHECKLIST.md; the pass is
complete only when both devices pass all nine steps. (Owner testing on 2026-12-19 closed this gate; per-step evidence was not recorded.)

## Automated emulation already run (2026-12-18)

Local gates against the production build, all green:

- `npm run check` — typecheck, lint, unit tests, build,
  production-copy/facts validator.
- `npm run test:visual` — hero text geometry 320–430px
  (including short heights), 7 screenshot baselines at 0.5%
  pixel tolerance, accessibility gate.
- `npm run test:a11y` — axe-core WCAG A/AA, label/alt/target/
  contrast checks, keyboard walk with visible focus, 200%/400%
  zoom-equivalent reflow, forced-colors, reduced-motion.
- `npm run test:e2e` — all six enquiry interests construct the
  correct WhatsApp URLs (intercepted, nothing sent), empty-submit
  errors and focus, blocked-popup fallback, click-to-load map
  privacy, offline-after-load, slow-network and blocked-asset
  behaviour.

These results are re-run in CI on every push to `main`
(CI, Visual regression, Lighthouse workflows). Safari/Firefox
engines and screen-reader speech (open checks for the client
sign-off period); the physical-device gate itself was closed by
owner testing on 2026-12-19
remain the named external gates until hardware is available.
