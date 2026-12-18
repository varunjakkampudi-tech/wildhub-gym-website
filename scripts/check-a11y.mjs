#!/usr/bin/env node
/**
 * Automated accessibility checks against the production build (dist/).
 *
 * What this covers (headless Chrome over CDP, same plumbing as the
 * geometry/screenshot gates in scripts/lib/cdp.mjs):
 *   1. axe-core (devDependency) with WCAG 2.0/2.1/2.2 A+AA rule tags
 *      at desktop (1440×900) and mobile (390×844) sizes, with every
 *      <details> expanded so collapsed form/FAQ content is scanned.
 *      Violations fail the gate; "incomplete" results (axe could not
 *      decide, e.g. text over photography) are printed, not hidden.
 *   2. Manual in-page checks axe does not fully cover here: image alt
 *      attributes, form-control labels, duplicate ids, heading order,
 *      standalone-control target size (≥24×24 CSS px, WCAG 2.2 AA
 *      2.5.8), and computed text contrast for text on solid
 *      backgrounds (text over images/gradients is counted as skipped,
 *      never assumed to pass).
 *   3. Zoom reflow: viewports equivalent to 200% zoom on a 1440×900
 *      window (720×450 CSS px), 400% zoom on 1440×900 (360×225) and
 *      the WCAG 1.4.10 reference width (320 CSS px). No horizontal
 *      overflow, and key controls scrolled into view must not be
 *      obscured by the sticky header or the mobile action bar.
 *      Viewport emulation approximates browser zoom in CSS-pixel
 *      terms; it is not the browser zoom UI itself.
 *   4. Keyboard: real Tab key events (CDP Input) walk the page at
 *      desktop and mobile sizes. The skip link must be first; nav,
 *      hero CTA, training filters, gallery items, form fields/submit,
 *      FAQ summaries and footer links must be reachable (plus the
 *      mobile menu toggle and sticky action bar on mobile), and every
 *      focused element must match :focus-visible with a non-zero
 *      outline. The gallery lightbox must open with Enter, move focus
 *      inside, close with Escape and return focus to the thumbnail.
 *
 * What this does NOT cover: screen-reader speech output
 * (NVDA/VoiceOver/TalkBack) and physical-device behaviour. Those
 * remain manual checks; see docs/QUALITY.md.
 *
 * Usage:  npm run build && npm run test:a11y
 * Env:    CHROME_PATH  explicit Chrome/Chromium binary (CI sets this)
 *         BASE_URL     test an already-served origin instead of dist/
 * Exit:   0 pass · 1 accessibility failure · 2 Chrome/setup error
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate, gotoReady, launchSite, sleep } from './lib/cdp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const axeSource = readFileSync(join(root, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
const axeVersion = JSON.parse(
  readFileSync(join(root, 'node_modules', 'axe-core', 'package.json'), 'utf8'),
).version;

const failures = [];
const notes = [];
const fail = (message) => failures.push(message);

/** Expand collapsed content and trigger scroll-reveal states. */
const PREPARE = `(async () => {
  for (const details of document.querySelectorAll('details')) details.open = true;
  const step = Math.max(200, window.innerHeight - 100);
  for (let y = 0; y < document.body.scrollHeight; y += step) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 60));
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  await new Promise((r) => setTimeout(r, 250));
  return true;
})()`;

async function runAxe(cdp, label) {
  await evaluate(cdp, axeSource);
  const result = await evaluate(
    cdp,
    `window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      resultTypes: ['violations', 'incomplete'],
    }).then((r) => ({
      violations: r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
        nodeCount: v.nodes.length,
      })),
      incomplete: r.incomplete.map((v) => ({ id: v.id, nodeCount: v.nodes.length })),
    }))`,
  );
  for (const violation of result.violations) {
    fail(
      `axe ${label}: ${violation.id} (${violation.impact}, ${violation.nodeCount} node(s)) ` +
        `${violation.help} — e.g. ${violation.nodes.join(' | ')}`,
    );
  }
  const incompleteSummary =
    result.incomplete.length === 0
      ? 'none'
      : result.incomplete.map((v) => `${v.id}×${v.nodeCount}`).join(', ');
  notes.push(
    `axe ${label}: ${result.violations.length} violation(s); incomplete: ${incompleteSummary}`,
  );
  console.log(
    `  axe ${label}: ${result.violations.length} violation(s), incomplete: ${incompleteSummary}`,
  );
}

/**
 * Manual checks. Returns counts plus problem strings; contrast is
 * computed only where a solid background can be resolved by walking
 * ancestors — anything over an image/gradient is skipped and counted.
 */
const MANUAL_CHECKS = `(() => {
  const problems = [];
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
  };
  const describe = (el) =>
    el.tagName.toLowerCase() +
    (el.id ? '#' + el.id : '') +
    (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\\s+/).join('.') : '');

  // Images must carry an alt attribute (empty alt = decorative).
  let images = 0;
  for (const img of document.querySelectorAll('img')) {
    images += 1;
    if (!img.hasAttribute('alt')) problems.push('img without alt: ' + (img.getAttribute('src') || describe(img)));
  }

  // Form controls need a programmatic label.
  let controls = 0;
  for (const el of document.querySelectorAll('input, select, textarea')) {
    if (el.type === 'hidden') continue;
    controls += 1;
    const labelled =
      (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) ||
      el.closest('label') ||
      el.getAttribute('aria-label') ||
      el.getAttribute('aria-labelledby');
    if (!labelled) problems.push('unlabelled form control: ' + describe(el));
  }

  // Duplicate ids break label/aria references.
  const ids = new Map();
  for (const el of document.querySelectorAll('[id]')) {
    ids.set(el.id, (ids.get(el.id) || 0) + 1);
  }
  for (const [id, count] of ids) {
    if (count > 1) problems.push('duplicate id "' + id + '" ×' + count);
  }

  if (!document.documentElement.lang) problems.push('html element has no lang attribute');
  if (!document.title.trim()) problems.push('document has no title');

  // Heading levels must not skip (h1 → h3 etc.).
  let previousLevel = 0;
  let headings = 0;
  for (const heading of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    if (!visible(heading)) continue;
    headings += 1;
    const level = Number(heading.tagName[1]);
    if (previousLevel && level > previousLevel + 1) {
      problems.push('heading level skips h' + previousLevel + ' → h' + level + ': "' +
        heading.textContent.trim().slice(0, 40) + '"');
    }
    previousLevel = level;
  }

  // Standalone controls: WCAG 2.2 AA target size minimum 24×24.
  // Inline links inside sentences are exempt in the criterion and are
  // not selected here.
  let targets = 0;
  const targetSelector =
    'button, summary, input, select, textarea, .main-nav a, .mobile-menu a, ' +
    '.action-bar a, .enquiry-chip, .header-enquire, .brand';
  for (const el of document.querySelectorAll(targetSelector)) {
    if (!visible(el)) continue;
    targets += 1;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) {
      problems.push('target smaller than 24×24: ' + describe(el) + ' ' +
        r.width.toFixed(0) + '×' + r.height.toFixed(0) + 'px');
    }
  }

  // Contrast for text on resolvable solid backgrounds.
  const parseRgb = (value) => {
    const match = value.match(/rgba?\\(([^)]+)\\)/);
    if (!match) return null;
    const parts = match[1].split(',').map((p) => parseFloat(p));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const luminance = ({ r, g, b }) => {
    const channel = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  let contrastChecked = 0;
  let contrastSkipped = 0;
  let worstRatio = Infinity;
  for (const el of document.querySelectorAll('body *')) {
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .filter(Boolean)
      .join(' ');
    if (!directText || !visible(el)) continue;
    const style = getComputedStyle(el);
    if (style.opacity === '0') continue;
    let background = null;
    let node = el;
    while (node && node !== document.documentElement) {
      const nodeStyle = getComputedStyle(node);
      if (nodeStyle.backgroundImage !== 'none') { background = 'image'; break; }
      const parsed = parseRgb(nodeStyle.backgroundColor);
      if (parsed && parsed.a >= 0.99) { background = parsed; break; }
      node = node.parentElement;
    }
    if (!background || background === 'image') { contrastSkipped += 1; continue; }
    const foreground = parseRgb(style.color);
    if (!foreground) { contrastSkipped += 1; continue; }
    const ratio =
      (Math.max(luminance(foreground), luminance(background)) + 0.05) /
      (Math.min(luminance(foreground), luminance(background)) + 0.05);
    const fontSize = parseFloat(style.fontSize);
    const bold = Number(style.fontWeight) >= 700;
    const large = fontSize >= 24 || (bold && fontSize >= 18.66);
    const required = large ? 3 : 4.5;
    contrastChecked += 1;
    worstRatio = Math.min(worstRatio, ratio / required);
    if (ratio < required) {
      problems.push('contrast ' + ratio.toFixed(2) + ':1 below ' + required + ':1 for ' +
        describe(el) + ' "' + directText.slice(0, 40) + '"');
    }
  }

  return { problems, images, controls, headings, targets, contrastChecked, contrastSkipped,
    worstRatio: worstRatio === Infinity ? null : Number(worstRatio.toFixed(2)) };
})()`;

async function runManual(cdp, label) {
  const result = await evaluate(cdp, MANUAL_CHECKS);
  for (const problem of result.problems) fail(`manual ${label}: ${problem}`);
  const summary =
    `${result.images} images, ${result.controls} form controls, ${result.headings} headings, ` +
    `${result.targets} targets, contrast checked ${result.contrastChecked} ` +
    `(skipped ${result.contrastSkipped} over image/gradient), ` +
    `${result.problems.length} problem(s)`;
  notes.push(`manual ${label}: ${summary}`);
  console.log(`  manual ${label}: ${summary}`);
}

/** Zoom-reflow equivalent viewports: no overflow, controls unobscured. */
const REFLOW_VIEWPORTS = [
  { width: 720, height: 450, label: '720×450 (200% of 1440×900)' },
  { width: 360, height: 225, label: '360×225 (400% of 1440×900)' },
  { width: 320, height: 256, label: '320×256 (WCAG 1.4.10 reference)' },
];

const REFLOW_CHECK = `(async () => {
  const problems = [];
  const tolerance = 1;
  if (document.documentElement.scrollWidth > window.innerWidth + tolerance) {
    problems.push('horizontal overflow: scrollWidth ' + document.documentElement.scrollWidth +
      ' > innerWidth ' + window.innerWidth);
  }
  // Key controls, reached the way a keyboard user reaches them
  // (focus() triggers the browser's own scroll-into-view), must not
  // be obscured by the sticky header or the fixed mobile action
  // bar: some part of the control must lie in the unobscured band
  // and be the topmost element there.
  const header = document.querySelector('.site-header');
  const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
  const barEl = document.querySelector('.action-bar');
  const barVisible =
    barEl && getComputedStyle(barEl).display !== 'none' && barEl.getBoundingClientRect().height > 0;
  const bandTop = Math.max(0, headerBottom);
  const bandBottom = barVisible ? barEl.getBoundingClientRect().top : window.innerHeight;
  const selectors = [
    '.hero-ctas a', '[data-goal-filter]', '[data-gallery-item]',
    '[data-combined-form] input, [data-combined-form] select',
    '[data-combined-submit]', '.faq-item summary', '.action-bar a',
  ];
  let checked = 0;
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (!el) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || el.getBoundingClientRect().height === 0) continue;
    el.focus();
    // Focus scrolling is smooth-animated and may start late under
    // load; wait until the control reaches the unobscured band or
    // scrolling has clearly settled (stable for 1.2s after moving).
    let lastY = -1;
    let stableTicks = 0;
    let moved = false;
    for (let i = 0; i < 150; i += 1) {
      await new Promise((r) => setTimeout(r, 100));
      const r = el.getBoundingClientRect();
      const inBand =
        Math.min(r.bottom, bandBottom) - Math.max(r.top, bandTop) >=
        Math.min(24, r.height);
      if (inBand) break;
      if (window.scrollY !== lastY) {
        moved = true;
        stableTicks = 0;
      } else if (moved) {
        stableTicks += 1;
        if (stableTicks >= 12) break;
      }
      lastY = window.scrollY;
    }
    const rect = el.getBoundingClientRect();
    // Controls inside the header/action bar are the overlay itself,
    // not obscured by it.
    const inOverlay = Boolean(el.closest('.site-header, .action-bar'));
    const overlapTop = inOverlay ? rect.top : Math.max(rect.top, bandTop);
    const overlapBottom = inOverlay ? rect.bottom : Math.min(rect.bottom, bandBottom);
    checked += 1;
    if (overlapBottom - overlapTop < Math.min(24, rect.height)) {
      problems.push('control obscured on focus: ' + selector + ' spans ' +
        rect.top.toFixed(0) + '..' + rect.bottom.toFixed(0) + ', unobscured band ' +
        bandTop.toFixed(0) + '..' + bandBottom.toFixed(0));
      continue;
    }
    const cx = Math.min(Math.max(rect.left + rect.width / 2, 1), window.innerWidth - 1);
    const cy = (overlapTop + overlapBottom) / 2;
    const top = document.elementFromPoint(cx, cy);
    if (!top || !(top === el || el.contains(top))) {
      problems.push('control covered on focus: ' + selector + ' covered by ' +
        (top ? top.tagName.toLowerCase() + '.' + String(top.className).split(' ')[0] : 'nothing'));
    }
  }
  if (document.activeElement) document.activeElement.blur();
  // At the very bottom, footer content must clear the fixed bar:
  // either body bottom padding reserves the bar height, or the last
  // footer element ends above it.
  const bar = document.querySelector('.action-bar');
  let barInfo = 'no action bar';
  if (bar && getComputedStyle(bar).display !== 'none' && bar.getBoundingClientRect().height > 0) {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 120));
    const barRect = bar.getBoundingClientRect();
    const footer = document.querySelector('footer');
    const footerBottom = footer ? footer.getBoundingClientRect().bottom : 0;
    barInfo = 'action bar top ' + barRect.top.toFixed(0) + ', footer bottom ' + footerBottom.toFixed(0);
    if (footerBottom > barRect.top + tolerance) {
      problems.push('footer content hidden behind action bar at page bottom (' + barInfo + ')');
    }
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  return { problems, checked, barInfo,
    scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
})()`;

async function runReflow(cdp, baseUrl) {
  for (const viewport of REFLOW_VIEWPORTS) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: viewport.width < 900,
    });
    await gotoReady(cdp, baseUrl);
    await evaluate(cdp, PREPARE);
    const result = await evaluate(cdp, REFLOW_CHECK);
    for (const problem of result.problems) fail(`reflow ${viewport.label}: ${problem}`);
    const summary =
      `scrollWidth ${result.scrollWidth}/${result.innerWidth}, ` +
      `${result.checked} controls unobscured-checked, ${result.barInfo}, ` +
      `${result.problems.length} problem(s)`;
    notes.push(`reflow ${viewport.label}: ${summary}`);
    console.log(`  reflow ${viewport.label}: ${summary}`);
  }
}

const FOCUS_STATE = `(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return { body: true };
  const style = getComputedStyle(el);
  const inNav = Boolean(el.closest('.main-nav, .mobile-menu'));
  return {
    body: false,
    tag: el.tagName.toLowerCase(),
    id: el.id || '',
    className: typeof el.className === 'string' ? el.className : '',
    text: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40),
    focusVisible: el.matches(':focus-visible'),
    outlineWidth: parseFloat(style.outlineWidth) || 0,
    outlineStyle: style.outlineStyle,
    categories: {
      skipLink: el.classList.contains('skip-link'),
      nav: inNav,
      menuToggle: el.hasAttribute('data-menu-toggle'),
      heroCta: Boolean(el.closest('.hero-ctas')),
      filter: el.hasAttribute('data-goal-filter'),
      gallery: el.hasAttribute('data-gallery-item'),
      formField: Boolean(el.closest('[data-combined-form]')) &&
        ['input', 'select', 'textarea'].includes(el.tagName.toLowerCase()),
      formSubmit: el.hasAttribute('data-combined-submit'),
      faqSummary: el.tagName.toLowerCase() === 'summary' && Boolean(el.closest('.faq-item')),
      footer: Boolean(el.closest('footer')),
      actionBar: Boolean(el.closest('.action-bar')),
    },
  };
})()`;

async function pressKey(cdp, key, code, virtualKeyCode) {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
  if (key === 'Enter') {
    // Button activation via Enter needs the char event in headless
    // Chrome; keyDown/keyUp alone do not fire click.
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'char',
      key,
      code,
      text: '\r',
      windowsVirtualKeyCode: virtualKeyCode,
      nativeVirtualKeyCode: virtualKeyCode,
    });
  }
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
}

async function runKeyboard(cdp, baseUrl, { label, width, height, mobile, required }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await gotoReady(cdp, baseUrl);
  await evaluate(
    cdp,
    `window.scrollTo({ top: 0, behavior: 'instant' }); document.body.focus(); true`,
  );
  const seen = [];
  const reached = new Set();
  let previousSignature = '';
  for (let i = 0; i < 200; i += 1) {
    await pressKey(cdp, 'Tab', 'Tab', 9);
    await sleep(30);
    const state = await evaluate(cdp, FOCUS_STATE);
    if (state.body) break;
    const signature = `${state.tag}#${state.id}.${state.className}:${state.text}`;
    if (signature === previousSignature) break; // focus stuck
    previousSignature = signature;
    seen.push(state);
    for (const [category, hit] of Object.entries(state.categories)) {
      if (hit) reached.add(category);
    }
    if (seen.length > 1 && state.categories.skipLink) break; // wrapped around
  }
  if (seen.length === 0 || !seen[0].categories.skipLink) {
    fail(`keyboard ${label}: first Tab stop is not the skip link (got ${seen[0]?.tag ?? 'none'})`);
  }
  for (const category of required) {
    if (!reached.has(category)) fail(`keyboard ${label}: Tab never reaches ${category}`);
  }
  const invisible = seen.filter(
    (state) => !state.focusVisible || state.outlineStyle === 'none' || state.outlineWidth === 0,
  );
  for (const state of invisible.slice(0, 5)) {
    fail(
      `keyboard ${label}: no visible focus outline on ${state.tag}.${state.className} "${state.text}"`,
    );
  }
  const summary =
    `${seen.length} Tab stops, reached: ${[...reached].join(', ')}, ` +
    `${invisible.length} without visible focus`;
  notes.push(`keyboard ${label}: ${summary}`);
  console.log(`  keyboard ${label}: ${summary}`);
}

async function runLightboxKeyboard(cdp) {
  // Focus the first gallery thumbnail, open with Enter, close with
  // Escape, and require focus to return to the thumbnail.
  await evaluate(
    cdp,
    `document.querySelector('[data-gallery-item]').scrollIntoView({ block: 'center', behavior: 'instant' });
     document.querySelector('[data-gallery-item]').focus(); true`,
  );
  await pressKey(cdp, 'Enter', 'Enter', 13);
  await sleep(200);
  const opened = await evaluate(
    cdp,
    `(() => {
      const dialog = document.querySelector('[data-lightbox]');
      return { open: Boolean(dialog && dialog.open),
        focusInside: Boolean(dialog && dialog.contains(document.activeElement)) };
    })()`,
  );
  if (!opened.open) fail('keyboard lightbox: Enter on gallery item did not open the dialog');
  if (opened.open && !opened.focusInside) {
    fail('keyboard lightbox: focus did not move inside the dialog on open');
  }
  await pressKey(cdp, 'Escape', 'Escape', 27);
  await sleep(200);
  const closed = await evaluate(
    cdp,
    `(() => {
      const dialog = document.querySelector('[data-lightbox]');
      return { open: Boolean(dialog && dialog.open),
        focusReturned: document.activeElement === document.querySelector('[data-gallery-item]') };
    })()`,
  );
  if (closed.open) fail('keyboard lightbox: Escape did not close the dialog');
  if (!closed.focusReturned) fail('keyboard lightbox: focus did not return to the thumbnail');
  const summary =
    `open=${opened.open} focusInside=${opened.focusInside} ` +
    `escapeClosed=${!closed.open} focusReturned=${closed.focusReturned}`;
  notes.push(`keyboard lightbox: ${summary}`);
  console.log(`  keyboard lightbox: ${summary}`);
}

async function main() {
  const { cdp, baseUrl, cleanup } = await launchSite({
    root,
    servePort: 4181,
    debugPort: 9231,
    label: 'a11y',
  });
  console.log(`Accessibility checks (axe-core ${axeVersion}) against ${baseUrl}`);
  try {
    for (const viewport of [
      { label: 'desktop 1440×900', width: 1440, height: 900, mobile: false },
      { label: 'mobile 390×844', width: 390, height: 844, mobile: true },
    ]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.mobile,
      });
      await gotoReady(cdp, baseUrl);
      await evaluate(cdp, PREPARE);
      await runAxe(cdp, viewport.label);
      await runManual(cdp, viewport.label);
    }

    await runReflow(cdp, baseUrl);

    await runKeyboard(cdp, baseUrl, {
      label: 'desktop 1440×900',
      width: 1440,
      height: 900,
      mobile: false,
      required: [
        'skipLink',
        'nav',
        'heroCta',
        'filter',
        'gallery',
        'formField',
        'formSubmit',
        'faqSummary',
        'footer',
      ],
    });
    await runLightboxKeyboard(cdp);
    await runKeyboard(cdp, baseUrl, {
      label: 'mobile 390×844',
      width: 390,
      height: 844,
      mobile: true,
      required: [
        'skipLink',
        'menuToggle',
        'heroCta',
        'gallery',
        'formField',
        'formSubmit',
        'actionBar',
      ],
    });
  } finally {
    await cleanup();
  }

  if (failures.length > 0) {
    console.error(`\n✗ a11y: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log(
    '\n✓ a11y: axe WCAG A/AA tags clean at desktop+mobile, manual checks pass, ' +
      'zoom-reflow viewports unobscured, keyboard walk reaches all required controls ' +
      'with visible focus. Screen-reader speech and physical devices are not covered ' +
      'by this automated gate.',
  );
}

main().catch((error) => {
  console.error(`✗ a11y: setup error — ${error.message}`);
  process.exit(2);
});
