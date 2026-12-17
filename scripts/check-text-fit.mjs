#!/usr/bin/env node
/**
 * Hero text-fit geometry regression test (v5, extended v5.1).
 *
 * Why: the hero headline uses nowrap lines sized in vw. A font-metric
 * or copy change can silently push a line past the viewport edge on
 * narrow phones — unit tests and the content validator cannot see
 * layout. This script measures real rendered geometry in headless
 * Chrome at common phone sizes and fails if any hero line/eyebrow/
 * rating/form label extends beyond the viewport, if the page scrolls
 * horizontally, or if the sticky action bar covers hero content at
 * short viewport heights.
 *
 * Usage:  npm run build && npm run test:geometry
 * Env:    CHROME_PATH  explicit Chrome/Chromium binary (CI sets this)
 *         BASE_URL     test an already-served origin instead of dist/
 * Exit:   0 pass · 1 geometry failure · 2 Chrome not found / setup error
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate, gotoReady, launchSite } from './lib/cdp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// [width, height] — includes short legacy/compact heights so the
// sticky-bar overlap check covers 320×568 and 360×640 (v5.1).
const VIEWPORTS = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [412, 844],
  [430, 932],
];
const SELECTORS = ['.hero-line', '.hero-eyebrow', '.hero-rating'];
// 1px tolerance both sides: sub-pixel rounding of vw-sized italic
// display type must not flake the gate; real overflow is tens of px.
const TOLERANCE_PX = 1;

/**
 * In-page measurement. Range rects measure the actual glyphs (an
 * element box can be full-width while its text overflows, and vice
 * versa with centred/italic type), so both are reported; the glyph
 * rect is what must fit. Also reports the sticky action bar and the
 * hero elements it must never cover, plus form label widths.
 */
const MEASURE = `(() => {
  const out = { innerWidth: window.innerWidth, innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth, items: [],
    bar: null, heroBottom: null, labels: [] };
  for (const selector of ${JSON.stringify(SELECTORS)}) {
    for (const el of document.querySelectorAll(selector)) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const glyphs = range.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      out.items.push({ selector, text: (el.textContent || '').trim().slice(0, 60),
        glyphLeft: glyphs.left, glyphRight: glyphs.right,
        boxLeft: box.left, boxRight: box.right });
    }
  }
  const bar = document.querySelector('.action-bar');
  if (bar) {
    const r = bar.getBoundingClientRect();
    const visible = getComputedStyle(bar).display !== 'none' && r.height > 0;
    out.bar = visible ? { top: r.top, bottom: r.bottom } : null;
  }
  // Lowest hero element a visitor must be able to tap/read at rest.
  let heroBottom = 0;
  for (const sel of ['.hero-ctas', '.hero-rating', '.hero-meta']) {
    const el = document.querySelector(sel);
    if (el) heroBottom = Math.max(heroBottom, el.getBoundingClientRect().bottom + window.scrollY);
  }
  out.heroBottom = heroBottom;
  for (const el of document.querySelectorAll('[data-combined-form] label')) {
    const r = el.getBoundingClientRect();
    out.labels.push({ text: (el.textContent || '').trim().slice(0, 40),
      left: r.left, right: r.right, width: r.width });
  }
  return out;
})()`;

async function main() {
  const { cdp, baseUrl, cleanup } = await launchSite({
    root,
    servePort: 4179,
    debugPort: 9229,
    label: 'geometry',
  });
  const failures = [];
  try {
    for (const [width, height] of VIEWPORTS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await gotoReady(cdp, baseUrl);
      const m = await evaluate(cdp, MEASURE);
      const lines = m.items.filter((i) => i.selector === '.hero-line');
      if (lines.length === 0) {
        failures.push(`${width}px: no .hero-line elements found — hero markup changed?`);
      }
      if (m.scrollWidth > m.innerWidth + TOLERANCE_PX) {
        failures.push(
          `${width}px: horizontal overflow — scrollWidth ${m.scrollWidth} > innerWidth ${m.innerWidth}`,
        );
      }
      for (const item of m.items) {
        if (item.glyphRight > m.innerWidth + TOLERANCE_PX || item.glyphLeft < -TOLERANCE_PX) {
          failures.push(
            `${width}px: ${item.selector} "${item.text}" glyphs span ` +
              `${item.glyphLeft.toFixed(1)}..${item.glyphRight.toFixed(1)} ` +
              `outside 0..${m.innerWidth}`,
          );
        }
      }
      for (const label of m.labels) {
        if (
          label.width > 0 &&
          (label.right > m.innerWidth + TOLERANCE_PX || label.left < -TOLERANCE_PX)
        ) {
          failures.push(
            `${width}px: form label "${label.text}" spans ` +
              `${label.left.toFixed(1)}..${label.right.toFixed(1)} outside 0..${m.innerWidth}`,
          );
        }
      }
      // Sticky bar must not cover hero CTAs/rating/meta when they are
      // in the initial viewport (short heights are the risk).
      if (m.bar && m.heroBottom > m.bar.top + TOLERANCE_PX && m.heroBottom <= m.innerHeight) {
        failures.push(
          `${width}×${height}: sticky action bar (top ${m.bar.top.toFixed(0)}) covers ` +
            `hero content ending at ${m.heroBottom.toFixed(0)}`,
        );
      }
      console.log(
        `  ${width}×${height}: innerWidth=${m.innerWidth} scrollWidth=${m.scrollWidth} ` +
          m.items
            .map((i) => `${i.selector} ${i.glyphLeft.toFixed(0)}..${i.glyphRight.toFixed(0)}`)
            .join(' · ') +
          (m.bar ? ` · barTop=${m.bar.top.toFixed(0)} heroBottom=${m.heroBottom.toFixed(0)}` : ''),
      );
    }
  } finally {
    await cleanup();
  }

  if (failures.length > 0) {
    console.error(`\n✗ geometry: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log(
    `✓ geometry: hero text fits at ${VIEWPORTS.map(([w]) => w).join('/')}px, ` +
      'no horizontal overflow, sticky bar clear of hero',
  );
}

main().catch((error) => {
  console.error(`✗ geometry: setup error — ${error.message}`);
  process.exit(2);
});
