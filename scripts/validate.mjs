#!/usr/bin/env node
/**
 * Post-build content gate.
 *
 * The page copy is static HTML (SEO + no-JS), while logic reads
 * src/config/gym.ts. This script fails the build if the built HTML
 * drifts from the verified facts, loses required SEO/meta, contains
 * placeholder text, or publishes any price other than the
 * owner-provided monthly ₹2,000/month (negotiable, 2026-12-17).
 * Run via `npm run validate`
 * (part of `npm run check` and CI).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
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
  'https://wildhubgym.in/', // canonical domain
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
  'See original gym photographs on Google Maps',
  'images/strength-600.webp', // v5.1 training set
  'images/trainer-600.webp',
  // v4 consolidation
  'WhatsApp Us', // v5 shortened header CTA
  'Ask About Plans on WhatsApp', // v6.2 hero + membership CTA (fee already published)
  'Book a Visit',
  'Why train at',
  'What our',
  'members say',
  'Find your',
  'Fitness Tools',
  'data-tools-details', // calculators collapsed by default
  'data-interest="Book a visit"', // visit preselect links
  'images/hero-desktop-1600.webp', // v5 hero (art-directed)
  'images/hero-mobile-768.webp',
  'Training zones and equipment', // gallery intro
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
  // v3.2 guards
  'Battle rope conditioning', // caption matches battle-rope image
  'rel="preload"', // hero image preload (v3.3)
  'form-slot', // reserved form height, no reveal shift (v3.3)
  'personalised or medical advice', // calculator framing
  // v6 owner decisions (2026-12-17): published monthly price,
  // amenities, certified trainers, trial-visit enquiry, local SEO.
  '₹2,000/month',
  'Membership <strong>₹2,000/month</strong> · negotiable', // hero price line
  'Monthly · ₹2,000',
  'Quarterly',
  'Annual',
  'Student',
  'Personal Training',
  'Ask about a trial visit',
  '<option>Trial visit</option>',
  'id="amenities"',
  'AC training floor',
  'Free weights &amp; dumbbells',
  'Cable machines',
  'Beginner-friendly guidance',
  'Certified trainer guidance',
  'Flexible early timings',
  'WhatsApp support',
  'Form correction on every station',
  'Workout planning for your goal',
  'Beginner onboarding from day one',
  'gym in Bhimavaram',
  'student gym membership',
  'name="geo.region" content="IN-AP"',
  'name="geo.placename"',
  'name="geo.position" content="16.542769;81.494507"',
  'name="ICBM" content="16.542769, 81.494507"',
  'property="og:locale" content="en_IN"',
  'property="og:image:alt"',
  'name="twitter:image:alt"',
  // Gallery tiles: training zones and equipment.
  'images/gym-interior-600.webp',
  'images/gym-cable-600.webp',
  'Training floor with benches and dumbbells',
];
for (const needle of REQUIRED) {
  check(html.includes(needle), `built HTML is missing required content: ${needle}`);
}

// v6.2: hero CTA and membership-panel CTA both read
// 'Ask About Plans on WhatsApp' (monthly fee already displayed).
check(
  (html.match(/Ask About Plans on WhatsApp/g) || []).length >= 2,
  'built HTML must carry Ask About Plans on WhatsApp in hero and membership panel',
);

const FORBIDDEN = [
  /lorem ipsum/i,
  /\bTODO\b/,
  // Bare "placeholder" is a legitimate form attribute; match filler copy only.
  /placeholder text|your text here|sample text/i,
  /Sunday[^<]{0,40}10:00 PM/,
  // Authenticity guards: no invented offers/discounts/guarantees.
  /free trial/i,
  /student discount/i,
  /\bguaranteed\b/i,
  /before.?and.?after/i,
  /instagram\.com/i,
  /4\.8\s*(?:★|star|Google)/i, // reference mockup rating is wrong; verified is 5.0/43
  /aggregateRating/, // self-serving rating markup removed (visible rating stays)
  /uses no cookies|no cookies or trackers/i, // inaccurate: Pexels sets a cookie
  /<iframe[^>]+google\.com\/maps/i, // map must stay click-to-load, never auto-embedded
  /deadlift/i, // no deadlift image exists; battle-ropes was miscaptioned
  /wa-float|data-wa-float/, // floating WhatsApp removed (overlap)
  /every review five stars/i, // rating claim kept only in Reviews, substantiated
  /e\.g\.\s*Varun|placeholder="[^"]*Varun/i, // owner name must not appear in the app UI
  /fonts\.googleapis\.com|fonts\.gstatic\.com/, // fonts self-hosted (v3.3 CLS fix); late swap shifted hero
  /images\.pexels\.com/, // images self-hosted (v4): no third-party image CDN/cookie
  /most-mentioned|Listing photos show|members praise|most-praised/i, // direct gym voice only
  /Start Your Journey/, // replaced by specific CTA (now Ask About Plans on WhatsApp)
  /Get Latest Fees/, // v6.2: monthly fee already published; CTA asks about plans
  /Fees aren't published|fees aren't published|aren't published online/, // v6 publishes monthly price
  /feature-strip/, // merged into Why WILDHUB (v4)
  /Loved by every reviewer/i, // replaced by What our members say
  /images\/(?:battle-ropes|bench-press|cable-training|dumbbell-arm-training|dumbbell-rack|dumbbells-training|trainer-guidance|weighted-conditioning|woman-weights-training)-/, // v5.1 retired filenames fully replaced
  /AI[- ]generated|AI[- ]enhanced|illustrative|AI imagery/i, // production-copy guard
  /varunjakkampudi-tech\.github\.io\/wildhub-gym-website/, // canonical is wildhubgym.in
];
for (const pattern of FORBIDDEN) {
  check(!pattern.test(html), `built HTML contains forbidden pattern: ${pattern}`);
}

// v6 price discipline: ₹2,000 is the ONLY rupee amount allowed,
// anywhere — visible copy, JSON-LD, percent-encoded WhatsApp links
// (decoded before scanning) and the built JS/CSS bundles.
{
  let decoded = html;
  try {
    decoded = decodeURIComponent(html.replace(/%(?![0-9a-fA-F]{2})/g, '%25'));
  } catch {
    failures.push('built HTML contains malformed percent-encoding');
  }
  const assetDir = join(dist, 'assets');
  const bundles = existsSync(assetDir)
    ? readdirSync(assetDir)
        .filter((f) => /\.(?:js|css)$/.test(f))
        .map((f) => readFileSync(join(assetDir, f), 'utf8'))
        .join('\n')
    : '';
  const scanned = `${html}\n${decoded}\n${bundles}`;
  check(scanned.includes('₹2,000/month'), 'published monthly price ₹2,000/month missing');
  const stray = scanned.replaceAll('₹2,000', '').match(/₹[^\s<"]*/g) ?? [];
  check(
    stray.length === 0,
    `only ₹2,000 may be published; found other rupee amount(s): ${[...new Set(stray)].join(', ')}`,
  );
}

// Exactly one H1 (hero headline).
check((html.match(/<h1[\s>]/g) ?? []).length === 1, 'built HTML must contain exactly one <h1>');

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
    check(club?.priceRange === '₹2,000/month', 'JSON-LD priceRange must be ₹2,000/month');
    check(club?.makesOffer?.['@type'] === 'Offer', 'JSON-LD makesOffer Offer missing');
    check(club?.makesOffer?.price === 2000, 'JSON-LD Offer price must be 2000');
    check(club?.makesOffer?.priceCurrency === 'INR', 'JSON-LD Offer currency must be INR');
    const amenityNames = (club?.amenityFeature ?? []).map((a) => a.name);
    for (const name of [
      'AC training floor',
      'Free weights & dumbbells',
      'Cable machines',
      'Benches',
      'Beginner-friendly guidance',
      'Certified trainer guidance',
      'Flexible early timings',
      'Near SRKR Engineering College',
      'WhatsApp support',
    ]) {
      check(amenityNames.includes(name), `JSON-LD amenityFeature missing: ${name}`);
    }
    const breadcrumb = graph.find((n) => n['@type'] === 'BreadcrumbList');
    check(
      Array.isArray(breadcrumb?.itemListElement) && breadcrumb.itemListElement.length >= 1,
      'JSON-LD BreadcrumbList missing',
    );
    const sunday = club?.openingHoursSpecification?.find((s) => s.dayOfWeek === 'Sunday');
    check(sunday?.closes === '10:00', 'JSON-LD Sunday close must be 10:00');
    const faq = graph.find((n) => n['@type'] === 'FAQPage');
    check(Boolean(faq), 'JSON-LD FAQPage node missing');
    check(
      Array.isArray(faq?.mainEntity) && faq.mainEntity.length >= 6,
      'JSON-LD FAQPage must carry the visible FAQ questions',
    );
    const feeAnswer =
      faq?.mainEntity?.find((q) => q.name === 'How much is the membership fee?')?.acceptedAnswer
        ?.text ?? '';
    check(
      feeAnswer.includes('₹2,000/month') && /negotiable/.test(feeAnswer),
      'JSON-LD FAQ fee answer must publish ₹2,000/month negotiable',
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

// --- Production-copy guard -------------------------------------------
// Scan every text file under public/ and dist/ (plus the source
// index.html) so wording cannot slip in through humans.txt, the
// manifest, robots/sitemap, OG/404 files or a built bundle. Scripts
// are not scanned, so this pattern itself cannot false-positive.
{
  const forbiddenWording = /AI[- ]generated|AI[- ]enhanced|illustrative|AI imagery/i;
  const textFile = /\.(?:html|txt|json|xml|webmanifest|js|css|svg)$/i;
  const scanTextFiles = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) scanTextFiles(path);
      else if (textFile.test(entry.name)) {
        check(
          !forbiddenWording.test(readFileSync(path, 'utf8')),
          `${path.replace(`${root}/`, '')} contains forbidden production wording`,
        );
      }
    }
  };
  scanTextFiles(join(root, 'public'));
  scanTextFiles(dist);
  check(
    !forbiddenWording.test(readFileSync(join(root, 'index.html'), 'utf8')),
    'index.html contains forbidden production wording',
  );
}
// Membership stays one panel/grid: the published monthly price plus
// negotiable enquiry chips — never an invented priced plan table.
check(
  /class="[^"]*membership-(?:panel|grid)/.test(html),
  'membership panel/grid class missing from built HTML (v5)',
);

// Meta description shortened in v5 (was 237 chars, truncated in
// search results). Cap at 185 with the place facts retained.
const metaDesc =
  html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/s)?.[1] ??
  html.match(/<meta[^>]*content="([^"]*)"[^>]*name="description"/s)?.[1] ??
  '';
check(metaDesc.length > 0, 'meta description missing');
check(
  metaDesc.length <= 185,
  `meta description too long: ${metaDesc.length} chars (v5 cap 185, was 237)`,
);
check(
  /WILDHUB/.test(metaDesc) && /Chinnamiram/.test(metaDesc),
  'meta description must keep WILDHUB + Chinnamiram',
);

// Hero mobile type rule: nowrap headline lines sized at 12.7vw so
// the longest line fits a 320px viewport. The geometry test
// (scripts/check-text-fit.mjs) proves the fit; this guard proves
// the rule survived the build/minification.
const cssDir = join(dist, 'assets');
const css = existsSync(cssDir)
  ? readdirSync(cssDir)
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(cssDir, f), 'utf8'))
      .join('\n')
  : '';
check(css.length > 0, 'no built CSS found in dist/assets');
check(
  /12\.7vw/.test(css),
  'built CSS is missing the hero mobile font rule (12.7vw) — see docs/DESIGN_SYSTEM.md',
);

// Image budgets (docs/IMAGE_GUIDELINES.md, docs/PERFORMANCE_BUDGET.md).
// Required v5 variants must exist AND fit; absence fails, it is not
// skipped — a missing hero variant means the srcset silently 404s
// or falls back to a multi-hundred-KB master.
const imagesDir = join(dist, 'images');
const imageFiles = existsSync(imagesDir) ? readdirSync(imagesDir) : [];
const kb = (bytes) => `${(bytes / 1024).toFixed(0)}KB`;
function budget(prefix, maxKb, label) {
  const matches = imageFiles.filter((f) => f.startsWith(prefix));
  check(matches.length > 0, `required image variant missing from dist/images: ${prefix}*`);
  for (const file of matches) {
    const size = statSync(join(imagesDir, file)).size;
    check(
      size < maxKb * 1024,
      `${label} over budget: dist/images/${file} is ${kb(size)} (budget <${maxKb}KB)`,
    );
  }
}
budget('hero-mobile-480', 150, 'hero mobile 480w');
budget('gym-interior-600', 60, 'gym interior 600w');
budget('gym-cable-600', 60, 'gym cable 600w');
budget('hero-desktop-1600', 250, 'hero desktop 1600w');
for (const file of imageFiles.filter((f) => /-600\.[a-z0-9]+$/i.test(f))) {
  const size = statSync(join(imagesDir, file)).size;
  check(
    size < 60 * 1024,
    `thumbnail over budget: dist/images/${file} is ${kb(size)} (budget <60KB)`,
  );
}

// Masters are source-only and must never deploy: they are ~1MB each
// and live outside public/ (docs/ASSETS.md). Scan all of dist.
function scanForMasters(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (/-master/i.test(entry.name)) {
      failures.push(
        // relative()+sep keeps this message correct on Windows too.
        `master asset must not deploy: dist/${relative(dist, join(dir, entry.name)).split(sep).join('/')}`,
      );
    }
    if (entry.isDirectory()) scanForMasters(join(dir, entry.name));
  }
}
scanForMasters(dist);

report();

function report() {
  if (failures.length > 0) {
    console.error(`\n✗ validate: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log('✓ validate: built HTML carries all verified facts, meta and assets');
}
