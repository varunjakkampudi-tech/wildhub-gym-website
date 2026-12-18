#!/usr/bin/env node
/**
 * Screenshot regression test (v5.1, items 09/27).
 *
 * Captures deterministic viewport screenshots of dist/ in headless
 * Chrome and pixel-diffs them (pixelmatch) against committed
 * baselines in tests/screenshots/. Catches visual breakage that
 * geometry/unit tests cannot see: clipped type, collapsed sections,
 * broken imagery, colour/spacing regressions.
 *
 * Determinism measures:
 *  - animations/transitions disabled, reveal states forced visible
 *  - time-dependent open-status pills hidden (text changes by clock)
 *  - waits for webfonts and for every <img> to decode before capture
 *  - deviceScaleFactor pinned to 1, scrollbars hidden
 * Tolerance: a shot fails when >0.5% of pixels differ (pixelmatch
 * threshold 0.1) — absorbs font-rasterisation noise between Chrome
 * builds while still catching real layout changes.
 *
 * Usage:  npm run build && npm run test:screenshots
 *         UPDATE_SCREENSHOTS=1 npm run test:screenshots  (re-baseline)
 * Env:    CHROME_PATH, BASE_URL as in check-text-fit.mjs
 *         SCREENSHOT_OUT  dir for actual/diff PNGs (default
 *                         tests/screenshots/__actual__; CI uploads it
 *                         as an artifact on failure)
 * Exit:   0 pass · 1 visual diff / missing baseline · 2 setup error
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { evaluate, gotoReady, launchSite, sleep } from './lib/cdp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_DIR = join(root, 'tests', 'screenshots');
const OUT_DIR = process.env.SCREENSHOT_OUT ?? join(BASELINE_DIR, '__actual__');
const UPDATE = process.env.UPDATE_SCREENSHOTS === '1';
const MAX_DIFF_RATIO = 0.005; // 0.5% of pixels

const SHOTS = [
  { name: '320x568-hero', width: 320, height: 568, mobile: true, target: null },
  { name: '390x844-hero', width: 390, height: 844, mobile: true, target: null },
  { name: '390x844-membership', width: 390, height: 844, mobile: true, target: '#membership' },
  { name: '768x1024-hero', width: 768, height: 1024, mobile: true, target: null },
  { name: '1440x900-hero', width: 1440, height: 900, mobile: false, target: null },
  { name: '1440x900-membership', width: 1440, height: 900, mobile: false, target: '#membership' },
  { name: '1440x900-gallery', width: 1440, height: 900, mobile: false, target: '#gallery' },
];

// Freeze everything that can vary between runs. The site CSP
// (style-src 'self') blocks injected <style>, so determinism comes
// from: a fixed clock injected before page scripts run (open/closed
// pill copy is clock-dependent), emulated prefers-reduced-motion
// (site CSS disables animation/transition), and forcing reveal
// states visible via their own class.
const FIXED_CLOCK = `(() => {
  const RealDate = Date;
  const fixed = new RealDate('2026-12-17T04:30:00.000Z').getTime(); // 10:00 IST, gym open
  class FixedDate extends RealDate {
    constructor(...args) { super(...(args.length ? args : [fixed])); }
    static now() { return fixed; }
  }
  window.Date = FixedDate;
})()`;
const STABILIZE = `(() => {
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  return true;
})()`;

const WAIT_IMAGES = `Promise.all(
  [...document.images].map((img) =>
    img.complete && img.naturalWidth > 0
      ? img.decode().catch(() => {})
      : new Promise((resolve) => {
          img.addEventListener('load', () => img.decode().then(resolve, resolve), { once: true });
          img.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 5000);
        }),
  ),
).then(() => document.fonts.ready).then(() => true)`;

async function capture(cdp, shot) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: shot.width,
    height: shot.height,
    deviceScaleFactor: 1,
    mobile: shot.mobile,
  });
  if (shot.target) {
    await evaluate(
      cdp,
      `document.querySelector(${JSON.stringify(shot.target)})?.scrollIntoView({ block: 'start' })`,
    );
    await sleep(350); // lazy images near the target start loading
  } else {
    await evaluate(cdp, 'window.scrollTo(0, 0)');
  }
  await evaluate(cdp, WAIT_IMAGES);
  await sleep(150);
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  return Buffer.from(data, 'base64');
}

async function main() {
  mkdirSync(BASELINE_DIR, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const { cdp, baseUrl, cleanup } = await launchSite({
    root,
    servePort: 4180,
    debugPort: 9230,
    label: 'screenshots',
  });
  const failures = [];
  try {
    // One navigation per viewport size; section shots reuse the page.
    let currentSize = '';
    for (const shot of SHOTS) {
      const sizeKey = `${shot.width}x${shot.height}`;
      if (sizeKey !== currentSize) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: shot.width,
          height: shot.height,
          deviceScaleFactor: 1,
          mobile: shot.mobile,
        });
        await cdp.send('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
        });
        await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: FIXED_CLOCK });
        await gotoReady(cdp, baseUrl);
        await evaluate(cdp, STABILIZE);
        // Eager-load lazy images so section shots are complete.
        await evaluate(
          cdp,
          `document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager'))`,
        );
        currentSize = sizeKey;
      }
      const actual = await capture(cdp, shot);
      const baselinePath = join(BASELINE_DIR, `${shot.name}.png`);
      if (UPDATE || !existsSync(baselinePath)) {
        writeFileSync(baselinePath, actual);
        console.log(`  ${shot.name}: baseline ${UPDATE ? 'updated' : 'created'}`);
        if (!UPDATE)
          failures.push(`${shot.name}: baseline was missing — created, review & commit it`);
        continue;
      }
      const expected = PNG.sync.read(readFileSync(baselinePath));
      const got = PNG.sync.read(actual);
      if (expected.width !== got.width || expected.height !== got.height) {
        failures.push(
          `${shot.name}: size ${got.width}x${got.height} != baseline ${expected.width}x${expected.height}`,
        );
        writeFileSync(join(OUT_DIR, `${shot.name}.actual.png`), actual);
        continue;
      }
      const diff = new PNG({ width: expected.width, height: expected.height });
      const diffPixels = pixelmatch(
        expected.data,
        got.data,
        diff.data,
        expected.width,
        expected.height,
        {
          threshold: 0.1,
        },
      );
      const ratio = diffPixels / (expected.width * expected.height);
      console.log(`  ${shot.name}: ${(ratio * 100).toFixed(3)}% pixels differ (${diffPixels})`);
      if (ratio > MAX_DIFF_RATIO) {
        failures.push(
          `${shot.name}: ${(ratio * 100).toFixed(2)}% pixels differ (limit 0.5%) — ` +
            'inspect actual/diff artifacts; re-baseline with UPDATE_SCREENSHOTS=1 if intentional',
        );
        writeFileSync(join(OUT_DIR, `${shot.name}.actual.png`), actual);
        writeFileSync(join(OUT_DIR, `${shot.name}.diff.png`), PNG.sync.write(diff));
      }
    }
  } finally {
    await cleanup();
  }

  if (failures.length > 0) {
    console.error(`\n✗ screenshots: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log(`✓ screenshots: ${SHOTS.length} shots within 0.5% of baselines`);
}

main().catch((error) => {
  console.error(`✗ screenshots: setup error — ${error.message}`);
  process.exit(2);
});
