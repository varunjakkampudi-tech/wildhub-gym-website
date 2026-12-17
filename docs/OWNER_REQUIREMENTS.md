# WILDHUB Gym — Owner Requirements & Decisions

Owner decisions recorded **2026-12-17** for v6.0.0. Anything not listed as
decided below must still not be invented, estimated or borrowed from another
gym. See also CONTENT_GUIDE.md (verified vs unverified facts),
PRODUCTION_CHECKLIST.md (status) and RUNBOOK.md (procedures).

## Decided 2026-12-17 (approved for publication)

1. **Membership price:** **₹2,000/month, negotiable** (owner-provided).
   Publish exactly that figure and the word "negotiable". No quarterly /
   half-yearly / annual price, joining fee, student offer, personal-training
   price, freeze/refund policy or payment-method claim is approved by this
   decision — those stay WhatsApp enquiries until the owner confirms them.
2. **Amenities & trainer guidance:** standard amenities and certified
   trainer guidance are approved to describe on the site: AC training floor, free weights & dumbbells, cable machines, benches, beginner-friendly guidance, certified trainer guidance, flexible early timings, near SRKR Engineering College, WhatsApp support.
   This does not approve named trainer profiles, qualifications of a
   specific person, or further extras (for example showers, Wi-Fi,
   parking) unless the owner confirms each one.
3. **Trial enquiry:** visitors may enquire about a trial / first visit.
   There is **no free-trial promise**: availability and any terms are
   confirmed by the gym on WhatsApp. Never publish "free trial" wording.
4. **Telugu:** a full Telugu interface is **not required**. The page stays
   English; the Telugu WhatsApp enquiry link (prefilled message) is kept.
   No native-review blocker remains for launch.
5. **Social accounts:** no YouTube or Instagram account creation by the
   developer — **the client handles social accounts**. Do not link a
   guessed handle; add a link only when the client supplies the official
   URL.
6. **Custom domain:** **later / skipped for now.** The site stays on the
   GitHub Pages URL; the relative asset base means the same build works
   unchanged on a future custom domain. Security headers that need a
   domain + CDN wait with it.
7. **Google Search Console:** to be set up via the **owner Gmail account**
   (parent browser step, pending — see "Remaining" below). Docs and the
   verification slot are prepared in RUNBOOK.md; **no verification token
   is committed until Google issues a real one** — never fabricate one.

## Remaining (complete list)

| Item                   | Owner of the step | Notes                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Custom domain          | Owner, later      | Skipped for v6; revisit when the owner wants one. Then: DNS for GitHub Pages + HTTPS, update canonical/sitemap/robots/OG URLs, add CDN security headers.                                                                                                                                                          |
| Social accounts        | Client            | Client creates/handles YouTube/Instagram. Developer adds links only from client-supplied official URLs.                                                                                                                                                                                                           |
| Google Search Console  | Parent step       | Verify via owner Gmail and submit the sitemap — full steps and the verification slot (HTML file in `public/` root, or meta tag in `index.html` head) are in RUNBOOK.md. Pending the parent browser session; no fake token in the repo meanwhile.                                                                  |
| Final client approval  | Client            | Client reviews the live v6 site (price, amenities, trial-enquiry wording) and signs off.                                                                                                                                                                                                                          |
| Real photos (optional) | Owner, optional   | Real gym photography would replace the disclosed AI-generated illustrative imagery. Optional for launch: imagery is labelled illustrative/AI-generated and real photos are linked via Google Maps. If supplied: entrance, training floor, equipment, cardio, changing area, consented action shots, ≥1600px hero. |

Nothing else is owner-blocked for v6. In particular, fees (₹2,000/month
negotiable), standard amenities, certified trainer guidance and trial
enquiry are decided; Telugu full interface, social creation and domain are
explicitly not required for this release.
