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
  'data-enquiry-form',
  'Pexels', // illustrative-image credit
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
    check(ld['@type'] === 'HealthClub', 'JSON-LD @type must be HealthClub');
    check(ld.telephone === '+919848884752', 'JSON-LD telephone mismatch');
    check(ld.aggregateRating?.reviewCount === '43', 'JSON-LD reviewCount mismatch');
    const sunday = ld.openingHoursSpecification?.find((s) => s.dayOfWeek === 'Sunday');
    check(sunday?.closes === '10:00', 'JSON-LD Sunday close must be 10:00');
  } catch (error) {
    failures.push(`JSON-LD does not parse: ${error.message}`);
  }
}

// Every local asset referenced by the page must exist in dist
// (guards the relative-base GitHub Pages strategy).
for (const [, ref] of html.matchAll(
  /(?:src|href)="(\.\/[^"]+|assets\/[^"]+|favicon\.svg|manifest\.webmanifest)"/g,
)) {
  const clean = ref.replace(/^\.\//, '').split('?')[0];
  check(existsSync(join(dist, clean)), `referenced asset missing from dist: ${ref}`);
}

for (const file of [
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'manifest.webmanifest',
  'favicon.svg',
  'og-image.svg',
]) {
  check(existsSync(join(dist, file)), `dist/${file} missing`);
}

report();

function report() {
  if (failures.length > 0) {
    console.error(`\n✗ validate: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log('✓ validate: built HTML carries all verified facts, meta and assets');
}
