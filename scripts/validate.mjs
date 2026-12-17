#!/usr/bin/env node
/**
 * Post-build content gate.
 *
 * The page copy is static HTML (SEO + no-JS), while logic reads
 * src/config/gym.ts. This script fails the build if the built HTML
 * drifts from the verified facts, loses required SEO/meta, contains
 * placeholder text, or invents a price. Run via `npm run validate`
 * (part of `npm run check` and CI).
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

const indexPath = join(dist, 'index.html');
check(existsSync(indexPath), 'dist/index.html missing — run npm run build first');
if (failures.length) report();

const html = readFileSync(indexPath, 'utf8');

const REQUIRED = [
  'WILDHUB Gym',
  'Chanti Raju Plaza',
  'SRKR Engineering College',
  '534204',
  'GFVV+4R',
  '+91 98488 84752',
  'tel:+919848884752',
  'https://wa.me/919848884752?text=',
  'https://maps.app.goo.gl/PtAR417tgR9iRo4Q8?g_st=ic',
  '5.0',
  '43 Google reviews',
  '6:00 AM – 10:00 AM', // Sunday hours (AM close, verified)
  'rel="canonical"',
  'property="og:title"',
  'name="twitter:card"',
  'application/ld+json',
  'Content-Security-Policy',
  'data-open-status',
  'data-combined-form',
  'og-image.png',
  'data-goal-filter',
  'data-gallery-item',
  'data-lightbox',
  'data-calculator-form',
  'See Real Gym Photos on Google Maps',
  'Pexels', // illustrative-image credit
  // v4 consolidation (external review 2026-12-17)
  'Enquire on WhatsApp',
  'Get Membership Fees', // specific primary CTA (was Start Your Journey)
  'Get Latest Fees on WhatsApp',
  'Book a Visit',
  'Why train at',
  'What our',
  'members say',
  'Find your',
  'Fitness Tools',
  'data-tools-details', // calculators collapsed by default
  'data-interest="Book a visit"', // visit preselect links
  'images/battle-ropes-1200.webp', // self-hosted hero (was Pexels CDN)
  'WILDHUB Gym Bhimavaram | Near SRKR College, Chinnamiram', // v4 title
  'తెలుగులో అడగండి', // Telugu WhatsApp enquiry option
  'Strength Training',
  'data-dropdown-toggle',
  // v3.1 hardening guards
  'For adults 18+',
  'data-map-load', // click-to-load map facade (no iframe until tapped)
  'no first-party cookies', // accurate privacy notice
  'Training Guidance',
  'data-membership-intent', // enquiry chips, no implied plans
  // v3.2 Bro re-review guards
  'Battle rope conditioning (illustrative)', // WH-11 caption matches photo 4164507
  'rel="preload"', // hero image preload (v3.3)
  'form-slot', // reserved form height, no reveal shift (v3.3)
  'personalised or medical advice', // WH-14 calculator framing
];
for (const needle of REQUIRED) {
  check(html.includes(needle), `built HTML is missing required content: ${needle}`);
}

const FORBIDDEN = [
  /lorem ipsum/i,
  /\bTODO\b/,
  // Bare "placeholder" is a legitimate form attribute; match filler copy only.
  /placeholder text|your text here|sample text/i,
  /₹\s?\d/,
  /Sunday[^<]{0,40}10:00 PM/,
  // Authenticity guards: no invented offers/discounts/guarantees.
  /free trial/i,
  /student discount/i,
  /\bguaranteed\b/i,
  /before.?and.?after/i,
  /instagram\.com/i,
  /4\.8\s*(?:★|star|Google)/i, // reference mockup rating is wrong; verified is 5.0/43
  /aggregateRating/, // self-serving review markup removed (visible rating stays)
  /uses no cookies|no cookies or trackers/i, // inaccurate: Pexels sets a cookie
  /<iframe[^>]+google\.com\/maps/i, // map must stay click-to-load, never auto-embedded
  /deadlift/i, // WH-11: no deadlift photo exists; battle-ropes was miscaptioned
  /wa-float|data-wa-float/, // WH-12: floating WhatsApp removed (overlap)
  /every review five stars/i, // rating claim kept only in Reviews, substantiated
  /e\.g\.\s*Varun|placeholder="[^"]*Varun/i, // owner name must not appear in the app UI
  /fonts\.googleapis\.com|fonts\.gstatic\.com/, // fonts self-hosted (v3.3 CLS fix); late swap shifted hero
  /images\.pexels\.com/, // photos self-hosted (v4): no Pexels CDN/cookie
  /most-mentioned|Listing photos show|members praise|most-praised/i, // direct gym voice only
  /Start Your Journey/, // replaced by specific Get Membership Fees CTA
  /feature-strip/, // merged into Why WILDHUB (v4)
  /Loved by every reviewer/i, // replaced by What our members say
];
for (const pattern of FORBIDDEN) {
  check(!pattern.test(html), `built HTML contains forbidden pattern: ${pattern}`);
}

// JSON-LD must parse and carry only verified facts.
const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
check(Boolean(ldMatch), 'JSON-LD block not found');
if (ldMatch) {
  try {
    const ld = JSON.parse(ldMatch[1]);
    const graph = Array.isArray(ld['@graph']) ? ld['@graph'] : [ld];
    const club = graph.find((n) => [n['@type']].flat().includes('HealthClub'));
    check(Boolean(club), 'JSON-LD HealthClub node missing');
    check([club?.['@type']].flat().includes('ExerciseGym'), 'JSON-LD ExerciseGym type missing');
    check(club?.telephone === '+919848884752', 'JSON-LD telephone mismatch');
    check(!('aggregateRating' in club), 'JSON-LD must not carry aggregateRating');
    check(club?.geo?.latitude === 16.542769, 'JSON-LD geo latitude mismatch');
    const sunday = club?.openingHoursSpecification?.find((s) => s.dayOfWeek === 'Sunday');
    check(sunday?.closes === '10:00', 'JSON-LD Sunday close must be 10:00');
    const faq = graph.find((n) => n['@type'] === 'FAQPage');
    check(Boolean(faq), 'JSON-LD FAQPage node missing');
    check(
      Array.isArray(faq?.mainEntity) && faq.mainEntity.length >= 6,
      'JSON-LD FAQPage must carry the visible FAQ questions',
    );
  } catch (error) {
    failures.push(`JSON-LD does not parse: ${error.message}`);
  }
}

// Every local asset referenced by the page must exist in dist
// (guards the relative-base GitHub Pages strategy).
for (const [, ref] of html.matchAll(
  /(?:src|href)="(\.\/[^"]+|assets\/[^"]+|images\/[^"]+|favicon\.svg|manifest\.webmanifest)"/g,
)) {
  const clean = ref.replace(/^\.\//, '').split('?')[0];
  check(existsSync(join(dist, clean)), `referenced asset missing from dist: ${ref}`);
}
// srcset candidates too (a missing gallery variant shipped once — never again).
for (const [, srcset] of html.matchAll(/srcset="([^"]+)"/g)) {
  for (const candidate of srcset.split(',')) {
    const ref = candidate.trim().split(/\s+/)[0];
    if (!ref || /^(?:https?:|data:)/.test(ref)) continue;
    const clean = ref.replace(/^\.\//, '').split('?')[0];
    check(existsSync(join(dist, clean)), `srcset asset missing from dist: ${ref}`);
  }
}

for (const file of [
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'manifest.webmanifest',
  'favicon.svg',
  'og-image.png',
]) {
  check(existsSync(join(dist, file)), `dist/${file} missing`);
}

// No-JS form privacy: every form ships hidden (JS reveals it) so it can
// never native-GET submit personal data into the URL, and each is
// followed by a <noscript> direct-contact fallback.
for (const attr of ['data-calculator-form', 'data-combined-form']) {
  const formTag = html.match(new RegExp(`<form[^>]*${attr}[^>]*>`))?.[0] ?? '';
  check(formTag.includes('hidden'), `${attr} must ship hidden (no-JS GET-submit guard)`);
}
check(
  (html.match(/<noscript>/g) ?? []).length >= 3,
  'noscript direct-contact fallbacks missing for forms',
);
check(html.includes('min="18"'), 'calculator age input must enforce adults 18+');

report();

function report() {
  if (failures.length > 0) {
    console.error(`\n✗ validate: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log('✓ validate: built HTML carries all verified facts, meta and assets');
}
