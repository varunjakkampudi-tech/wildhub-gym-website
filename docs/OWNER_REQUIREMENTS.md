# WILDHUB Gym — Owner Requirements

Everything the website still needs from the gym owner. Until an item
arrives, the site routes around it honestly (WhatsApp enquiry, Google
Maps real photos, illustrative imagery) — **nothing on this list may be
invented, estimated or borrowed from another gym.** Config slots in
`src/config/gym.ts` render each item automatically once populated and
stay hidden while empty. See also CONTENT_GUIDE.md (verified vs
unverified facts) and PRODUCTION_CHECKLIST.md (Blocked items).

## 1. Membership fees & plans

Needed: monthly / quarterly / half-yearly / annual prices, joining fee
(if any), what each plan includes, student offer terms (if any),
personal-training pricing, payment methods accepted, freeze/pause and
refund policy.
Until then: one membership panel + enquiry chips ("Get Latest Fees on
WhatsApp"); the validator blocks any ₹ figure in built HTML.

## 2. Trainer profiles

Needed per trainer: name, photo (with consent to publish), qualifications/
certifications, specialisations, experience, languages spoken.
Until then: "Training Guidance" section uses review-evidenced copy only;
no named or pictured trainers.

## 3. Real photography & video

Needed: entrance/exterior, training floor, equipment rows, cardio area,
changing/locker area, trainer/member action shots (consented), and
optionally a short walkthrough video. Phone photos are fine if sharp,
well-lit and landscape for hero use (≥1600px wide).
Until then: AI-generated + Pexels illustrative imagery, labelled as such,
with a "See Real Gym Photos on Google Maps" link.

## 4. Trial / first-visit offer

Needed: whether a trial exists at all; if yes — free or paid, duration,
what's included, booking conditions, eligibility.
Until then: "Book a Visit" collects interest without promising a trial;
the validator blocks "free trial" phrasing.

## 5. Instagram (and other socials)

Needed: official Instagram handle/URL (and YouTube/Facebook if active),
plus permission to link. The validator blocks instagram.com links until
a verified handle is supplied — a wrong/guessed handle is worse than none.

## 6. Custom domain

Needed: domain choice + purchase/ownership decision (e.g. a
`wildhub…` domain), then DNS access for GitHub Pages + HTTPS. A custom
domain also unlocks security headers (HSTS etc.) via a CDN, which
GitHub Pages alone cannot set.
Until then: site lives on the github.io URL with relative asset base, so
the same build works unchanged on a custom domain.

## 7. Google Search Console

Needed: owner Google account to verify the property (DNS or HTML-tag
verification), submit `sitemap.xml`, and confirm the Google Business
Profile details (hours, phone, photos) match the site.
Until then: sitemap/robots/schema are in place but unsubmitted; listing
facts are taken from the public profile and re-verified manually.

## 8. Telugu content review

Needed: a native Telugu speaker to review full-page Telugu copy before
an EN/తెలుగు toggle ships (tone, gym terminology, honorifics).
Until then: a Telugu WhatsApp enquiry link (prefilled message) in
contact + footer; the page itself stays English rather than shipping
unreviewed machine translation.

## Also pending (smaller)

- Member transformation stories with written consent (photos + text).
- Facilities/amenities confirmation (AC, parking, lockers, showers,
  water, Wi-Fi) and peak-hour guidance.
- Calculator professional validation (WH-14): a qualified trainer/
  nutrition professional to sanity-check BMI/TDEE framing.
- WhatsApp share-preview check on the owner's phone; real-device
  (Android) and screen-reader passes.
- Final visual sign-off on the v5 design.
