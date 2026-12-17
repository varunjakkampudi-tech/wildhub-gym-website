# Content Guide — Verified Facts Only

This site's credibility rule: **if it isn't verified, it isn't stated.**
Unverified topics (fees, offers, trainer names, class schedules) are presented as
"Ask on WhatsApp" enquiries, never as invented facts.

## Verified facts (source: gym's public Google listing)

| Fact                      | Value                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Name                      | WILDHUB Gym                                                                                                          |
| Category                  | Fitness center                                                                                                       |
| Address                   | 3rd Floor, Chanti Raju Plaza, Near SRKR Engineering College, Chinnamiram, Chinamiram Rural, Andhra Pradesh 534204    |
| Phone / WhatsApp          | +91 98488 84752 (`wa.me/919848884752`)                                                                               |
| Hours                     | Mon–Sat 5:00 AM–9:00 PM · **Sunday 6:00–10:00 AM** (AM close — structured listing data)                              |
| Rating                    | 5.0 from 43 reviews (all five-star)                                                                                  |
| Review themes             | Trainers (8), atmosphere (6), equipment (4), beginner-friendly (2), clean/hygienic, budget-friendly                  |
| Plus code                 | GFVV+4R Chinamiram Rural, Andhra Pradesh                                                                             |
| Coordinates               | 16.542769, 81.494507                                                                                                 |
| Maps link                 | https://maps.app.goo.gl/PtAR417tgR9iRo4Q8?g_st=ic                                                                    |
| Visible in listing photos | Cable crossover/functional trainer, benches, dumbbells, mats, mirrors, brick-pattern walls, large windows, reception |

Reviews on the site are **paraphrased** and attributed by first name (Manu, Honey,
Govardhan) as Google reviews — never long verbatim quotes.

## Not verified — do not publish without owner confirmation

- Membership prices, joining fees, offers, trial sessions
- Trainer names, qualifications, class timetable
- Personal training / diet plan availability and pricing
- Amenities beyond listing photos (AC, parking, lockers, showers…)
- Social media handles (none listed)

Training-zone copy is phrased from listing photos + review themes ("listing photos
show…", "reviewers call it beginner-friendly"), not as guaranteed services.

## Where facts live (keep in sync)

1. `src/config/gym.ts` — typed facts for logic (hours, phone, geo, rating).
2. `index.html` — the same facts as static copy + JSON-LD for SEO/no-JS.
3. `scripts/validate.mjs` — fails `npm run check` if built HTML loses a required
   fact, gains a price (`₹<digit>`), or states Sunday closing as 10 PM.

When a fact changes: update config + HTML + JSON-LD together, run `npm run check`,
and note the source in the commit/PR (use the _Content update_ issue template).

## Images

Page photos are illustrative Pexels stock (credited in the footer) — never caption
them as the actual gym. Real photos live on the Google Maps listing, linked from the
reviews section and footer. Replace with owner-approved real photography when available
(keep `srcset`, lazy loading and descriptive alt text).
