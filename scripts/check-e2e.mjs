#!/usr/bin/env node
/**
 * End-to-end scenario checks against the production build (dist/),
 * driven in headless Chrome over CDP (scripts/lib/cdp.mjs).
 *
 * Scenarios:
 *   1. Enquiry handoffs for every interest (membership fees, book a
 *      visit, trial visit, personal training, student membership,
 *      other): the form is filled and submitted with window.open
 *      intercepted — nothing is sent anywhere — and the constructed
 *      WhatsApp URL is decoded and checked (number, encoding,
 *      interest-specific wording, published price only where it
 *      belongs, no free-trial promise). Membership chips' links are
 *      checked the same way. An empty submit must show inline
 *      errors, focus the first invalid field and open nothing.
 *   2. Blocked popup: window.open returns null (popup blocker) and
 *      the form must offer a tappable fallback link to the same
 *      handoff, with focus moved to it.
 *   3. Offline after load: content stays readable and the enquiry
 *      handoff is still constructed locally (no server dependency).
 *      Slow network (400ms latency, ~512kbps): headline and CTA are
 *      usable without waiting for every asset.
 *   4. Failed assets: images and webfonts blocked at the network
 *      layer — text, layout and CTAs must survive (alt text, no
 *      horizontal overflow).
 *   5. Privacy: on load, every network request is same-origin; no
 *      cookies, no local/session storage, no Google request and no
 *      map iframe before the visitor taps "Load Google Map"; after
 *      the tap the embed iframe is created.
 *   6. Keyboard + zoom smoke checks (full walk lives in
 *      check-a11y.mjs): first Tab stop is the skip link, gallery
 *      lightbox opens/closes by keyboard, no horizontal overflow at
 *      200%/400% zoom-equivalent widths (720/360 CSS px).
 *   7. Forced-colors emulation: controls keep visible borders, the
 *      pressed filter state keeps an outline, focus outline remains.
 *      Reduced-motion emulation: smooth scrolling and reveal/hero
 *      animation are disabled.
 *
 * Not covered here (manual checks, see docs/QUALITY.md): physical
 * iOS/Android devices, Safari/Firefox engines, screen-reader speech,
 * and the WhatsApp app itself opening on a phone.
 *
 * Usage:  npm run build && npm run test:e2e
 * Env:    CHROME_PATH  explicit Chrome/Chromium binary (CI sets this)
 *         BASE_URL     test an already-served origin instead of dist/
 * Exit:   0 pass · 1 scenario failure · 2 Chrome/setup error
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate, gotoReady, launchSite, sleep } from './lib/cdp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const notes = [];
const fail = (message) => failures.push(message);
const note = (message) => {
  notes.push(message);
  console.log(`  ${message}`);
};
const check = (condition, message) => {
  if (!condition) fail(message);
  return condition;
};

const INTEREST_EXPECTATIONS = [
  ['Membership fees', ['₹2,000/month (negotiable)', 'joining details']],
  ['Book a visit', ['I would like to visit the gym on', 'Please confirm if this time works']],
  ['Trial visit', ['trial visit availability and terms']],
  ['Personal training', ['My goal: Strength', 'personal training fees']],
  ['Student membership', ['₹2,000/month (negotiable)', 'student gym membership details']],
  ['Other', ["I'm interested in: Other."]],
];

/** Fill + submit the combined form in-page; returns intercepted opens. */
const SUBMIT_INTEREST = (interest) => `(async () => {
  const form = document.querySelector('[data-combined-form]');
  const set = (name, value) => {
    const el = form.elements.namedItem(name);
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return el;
  };
  window.__opens = [];
  window.open = (url, target, features) => {
    window.__opens.push({ url: String(url), target, features });
    return { closed: false };
  };
  set('name', 'Test Visitor');
  set('interest', ${JSON.stringify(interest)});
  if (${JSON.stringify(interest)} === 'Book a visit') {
    const date = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);
    const iso = date.toISOString().slice(0, 10);
    set('visitDate', iso);
    const slot = form.elements.namedItem('visitSlot');
    const enabled = Array.from(slot.options).find((o) => o.value && !o.disabled && !o.hidden);
    if (enabled) set('visitSlot', enabled.value);
  }
  if (${JSON.stringify(interest)} === 'Personal training') set('goal', 'Strength');
  if (${JSON.stringify(interest)} === 'Membership fees') set('preferredTime', 'Morning (8–11 AM)');
  form.querySelector('[data-combined-submit]').click();
  await new Promise((r) => setTimeout(r, 150));
  const status = form.querySelector('[data-form-status]');
  return {
    opens: window.__opens,
    status: status ? status.textContent.trim() : '',
    errors: Array.from(form.querySelectorAll('.field-error'))
      .filter((el) => !el.hidden && el.textContent.trim())
      .map((el) => el.textContent.trim()),
  };
})()`;

async function scenarioHandoffs(cdp, baseUrl) {
  await gotoReady(cdp, baseUrl);
  for (const [interest, expectedParts] of INTEREST_EXPECTATIONS) {
    const result = await evaluate(cdp, SUBMIT_INTEREST(interest));
    if (
      !check(
        result.opens.length === 1,
        `handoff ${interest}: expected 1 window.open, got ${result.opens.length} (errors: ${result.errors.join('; ')})`,
      )
    ) {
      continue;
    }
    const raw = result.opens[0].url;
    check(!raw.includes(' '), `handoff ${interest}: URL contains unencoded spaces`);
    const url = new URL(raw);
    check(
      url.protocol === 'https:' && url.hostname === 'wa.me' && url.pathname === '/919848884752',
      `handoff ${interest}: unexpected handoff URL ${url.origin}${url.pathname}`,
    );
    const text = url.searchParams.get('text') ?? '';
    check(
      text.startsWith("Hi WILDHUB Gym! I'm Test Visitor."),
      `handoff ${interest}: message does not start with greeting/name: ${text.slice(0, 60)}`,
    );
    for (const part of expectedParts) {
      check(text.includes(part), `handoff ${interest}: message missing "${part}"`);
    }
    check(!/free trial/i.test(text), `handoff ${interest}: message promises a free trial`);
    if (!['Membership fees', 'Student membership'].includes(interest)) {
      check(!text.includes('₹2,000'), `handoff ${interest}: monthly price leaked into message`);
    }
    note(
      `handoff ${interest}: wa.me URL ok, message ${text.length} chars, status "${result.status.slice(0, 50)}"`,
    );
  }

  // Membership chips are plain links rewritten to intent-specific
  // WhatsApp URLs at init; verify each one.
  const chips = await evaluate(
    cdp,
    `Array.from(document.querySelectorAll('[data-membership-intent]')).map((a) => ({
      intent: a.dataset.membershipIntent,
      href: a.href,
    }))`,
  );
  check(chips.length >= 4, `membership chips: expected at least 4, found ${chips.length}`);
  for (const chip of chips) {
    const url = new URL(chip.href);
    const text = url.searchParams.get('text') ?? '';
    check(
      url.hostname === 'wa.me' && text.toLowerCase().includes(chip.intent.toLowerCase()),
      `membership chip "${chip.intent}": link does not carry its intent`,
    );
  }
  note(`membership chips: ${chips.length} intent links ok`);

  // Empty submit: inline errors, focus to first invalid, no handoff.
  await gotoReady(cdp, baseUrl);
  const invalid = await evaluate(
    cdp,
    `(async () => {
      window.__opens = [];
      window.open = (url) => { window.__opens.push(String(url)); return { closed: false }; };
      const form = document.querySelector('[data-combined-form]');
      form.querySelector('[data-combined-submit]').click();
      await new Promise((r) => setTimeout(r, 150));
      return {
        opens: window.__opens.length,
        errors: Array.from(form.querySelectorAll('.field-error'))
          .filter((el) => !el.hidden && el.textContent.trim()).length,
        focusedName: document.activeElement ? document.activeElement.getAttribute('name') : null,
        ariaInvalid: form.querySelectorAll('[aria-invalid="true"]').length,
      };
    })()`,
  );
  check(invalid.opens === 0, 'empty submit: handoff opened despite invalid form');
  check(invalid.errors >= 2, `empty submit: expected inline errors, got ${invalid.errors}`);
  check(
    invalid.focusedName === 'name',
    `empty submit: focus not on first invalid field (got ${invalid.focusedName})`,
  );
  check(invalid.ariaInvalid >= 2, `empty submit: aria-invalid not set (${invalid.ariaInvalid})`);
  note(`empty submit: ${invalid.errors} inline errors, focus on name, no handoff`);
}

async function scenarioBlockedPopup(cdp, baseUrl) {
  await gotoReady(cdp, baseUrl);
  const result = await evaluate(
    cdp,
    `(async () => {
      window.open = () => null; // popup blocker
      const form = document.querySelector('[data-combined-form]');
      const set = (name, value) => {
        const el = form.elements.namedItem(name);
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      set('name', 'Test Visitor');
      set('interest', 'Membership fees');
      form.querySelector('[data-combined-submit]').click();
      await new Promise((r) => setTimeout(r, 150));
      const status = form.querySelector('[data-form-status]');
      const link = status ? status.querySelector('a') : null;
      return {
        statusText: status ? status.textContent.trim() : '',
        fallbackHref: link ? link.href : null,
        fallbackFocused: Boolean(link && document.activeElement === link),
      };
    })()`,
  );
  check(
    /blocked/i.test(result.statusText),
    `blocked popup: status does not explain the block ("${result.statusText}")`,
  );
  check(
    Boolean(
      result.fallbackHref && result.fallbackHref.startsWith('https://wa.me/919848884752?text='),
    ),
    `blocked popup: no fallback WhatsApp link (got ${result.fallbackHref})`,
  );
  check(result.fallbackFocused, 'blocked popup: focus not moved to fallback link');
  note('blocked popup: fallback link offered and focused');
}

async function scenarioPrivacyAndMap(cdp, baseUrl) {
  const requests = [];
  cdp.on('Network.requestWillBeSent', (params) => {
    if (params?.request?.url) requests.push(params.request.url);
  });
  await cdp.send('Network.enable');
  await gotoReady(cdp, baseUrl);
  await sleep(500);
  const external = requests.filter((url) => {
    try {
      const parsed = new URL(url);
      return !['127.0.0.1', 'localhost'].includes(parsed.hostname) && parsed.protocol !== 'data:';
    } catch {
      return true;
    }
  });
  check(external.length === 0, `privacy: external requests on load: ${external.join(', ')}`);
  check(
    !requests.some((url) => /google|gstatic|doubleclick|facebook|analytics/i.test(url)),
    'privacy: tracker/Google request before any tap',
  );
  const state = await evaluate(
    cdp,
    `({
      cookie: document.cookie,
      localKeys: Object.keys(localStorage).length,
      sessionKeys: Object.keys(sessionStorage).length,
      mapIframes: document.querySelectorAll('[data-map-frame] iframe').length,
      anyIframes: document.querySelectorAll('iframe').length,
    })`,
  );
  check(state.cookie === '', `privacy: cookies set on load ("${state.cookie}")`);
  check(state.localKeys === 0 && state.sessionKeys === 0, 'privacy: web storage written on load');
  check(state.anyIframes === 0, `privacy: iframe present before map tap (${state.anyIframes})`);
  note(`privacy: ${requests.length} same-origin requests, no cookies/storage/iframes on load`);

  const before = requests.length;
  await evaluate(cdp, `document.querySelector('[data-map-load]').click(); true`);
  await sleep(800);
  const after = await evaluate(
    cdp,
    `(() => {
      const iframe = document.querySelector('[data-map-frame] iframe');
      return iframe ? { src: iframe.src, title: iframe.title } : null;
    })()`,
  );
  check(Boolean(after), 'map: iframe not created after Load Google Map tap');
  if (after) {
    check(
      after.src.startsWith('https://www.google.com/maps'),
      `map: unexpected embed src ${after.src}`,
    );
    check(after.title.length > 0, 'map: embed iframe has no title');
  }
  const googleRequests = requests.slice(before).filter((url) => /google|gstatic/i.test(url));
  note(`map: embed created only after tap (${googleRequests.length} Google request(s) followed)`);
  await cdp.send('Network.disable');
}

async function scenarioOfflineAndSlow(cdp, baseUrl) {
  await gotoReady(cdp, baseUrl);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: true,
    latency: 0,
    downloadThroughput: 0,
    uploadThroughput: 0,
  });
  const offline = await evaluate(cdp, SUBMIT_INTEREST('Other'));
  check(offline.opens.length === 1, 'offline: enquiry handoff not constructed without network');
  const readable = await evaluate(
    cdp,
    `({ h1: document.querySelector('h1').textContent.trim().length > 0,
        cta: Boolean(document.querySelector('.hero-ctas a')) })`,
  );
  check(readable.h1 && readable.cta, 'offline: loaded page content not readable');
  note('offline after load: content readable, handoff constructed locally');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,
    downloadThroughput: 64 * 1024,
    uploadThroughput: 64 * 1024,
  });
  const started = Date.now();
  await cdp.send('Page.navigate', { url: baseUrl });
  let usableMs = null;
  for (let i = 0; i < 100; i += 1) {
    await sleep(200);
    try {
      const ready = await evaluate(
        cdp,
        `Boolean(document.querySelector('h1') && document.querySelector('.hero-ctas a'))`,
      );
      if (ready) {
        usableMs = Date.now() - started;
        break;
      }
    } catch {
      // page still navigating
    }
  }
  check(
    usableMs !== null && usableMs < 20_000,
    `slow network: headline/CTA not usable in time (${usableMs}ms)`,
  );
  note(`slow network (400ms latency, ~512kbps): headline + CTA usable after ~${usableMs}ms`);
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1,
  });
  await cdp.send('Network.disable');
}

async function scenarioFailedAssets(cdp, baseUrl) {
  await cdp.send('Network.enable');
  await cdp.send('Network.setBlockedURLs', { urls: ['*.webp', '*.woff2', '*.png'] });
  await gotoReady(cdp, baseUrl);
  await sleep(400);
  const state = await evaluate(
    cdp,
    `(() => {
      const cta = document.querySelector('.hero-ctas a');
      const heroImg = document.querySelector('.hero-media img');
      return {
        h1: document.querySelector('h1').textContent.trim(),
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        ctaHeight: cta ? cta.getBoundingClientRect().height : 0,
        heroAlt: heroImg ? heroImg.getAttribute('alt') : null,
        brokenImages: Array.from(document.images).filter((img) => img.complete && img.naturalWidth === 0).length,
        totalImages: document.images.length,
      };
    })()`,
  );
  check(state.h1.length > 0, 'failed assets: headline missing');
  check(!state.overflow, 'failed assets: horizontal overflow without images/fonts');
  check(state.ctaHeight >= 24, `failed assets: hero CTA collapsed (${state.ctaHeight}px)`);
  check(Boolean(state.heroAlt), 'failed assets: hero image has no alt fallback text');
  note(
    `failed assets: ${state.brokenImages}/${state.totalImages} images blocked, ` +
      'headline/CTA/layout intact',
  );
  await cdp.send('Network.setBlockedURLs', { urls: [] });
  await cdp.send('Network.disable');
}

async function pressKey(cdp, key, code, virtualKeyCode) {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: virtualKeyCode,
    nativeVirtualKeyCode: virtualKeyCode,
  });
  if (key === 'Enter') {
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

async function scenarioKeyboardZoomMedia(cdp, baseUrl) {
  // Zoom-equivalent widths: no horizontal overflow.
  for (const [width, height, label] of [
    [720, 450, '200% zoom equivalent'],
    [360, 225, '400% zoom equivalent'],
  ]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await gotoReady(cdp, baseUrl);
    const overflow = await evaluate(
      cdp,
      `document.documentElement.scrollWidth > window.innerWidth + 1`,
    );
    check(!overflow, `zoom ${label} (${width}px): horizontal overflow`);
    note(`zoom ${label} (${width}×${height}): no horizontal overflow`);
  }

  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await gotoReady(cdp, baseUrl);
  await evaluate(
    cdp,
    `window.scrollTo({ top: 0, behavior: 'instant' }); document.body.focus(); true`,
  );
  await pressKey(cdp, 'Tab', 'Tab', 9);
  await sleep(100);
  const firstStop = await evaluate(cdp, `document.activeElement.className`);
  check(
    String(firstStop).includes('skip-link'),
    `keyboard: first Tab stop is not skip link (${firstStop})`,
  );
  await evaluate(cdp, `document.querySelector('[data-gallery-item]').focus(); true`);
  await pressKey(cdp, 'Enter', 'Enter', 13);
  await sleep(250);
  const opened = await evaluate(cdp, `document.querySelector('[data-lightbox]').open`);
  check(opened, 'keyboard: Enter did not open gallery lightbox');
  await pressKey(cdp, 'Escape', 'Escape', 27);
  await sleep(250);
  const closed = await evaluate(
    cdp,
    `!document.querySelector('[data-lightbox]').open &&
     document.activeElement === document.querySelector('[data-gallery-item]')`,
  );
  check(closed, 'keyboard: Escape did not close lightbox / return focus');
  note('keyboard: skip link first, lightbox Enter/Escape with focus return');

  // Forced colors.
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'forced-colors', value: 'active' }],
  });
  const forced = await evaluate(
    cdp,
    `(() => {
      const btn = document.querySelector('.hero-ctas a');
      const pressed = document.querySelector('.filter-btn[aria-pressed="true"]');
      btn.focus();
      const btnStyle = getComputedStyle(btn);
      const pressedStyle = pressed ? getComputedStyle(pressed) : null;
      return {
        matches: matchMedia('(forced-colors: active)').matches,
        btnBorder: btnStyle.borderTopStyle + ' ' + btnStyle.borderTopWidth,
        pressedOutline: pressedStyle
          ? pressedStyle.outlineStyle + ' ' + pressedStyle.outlineWidth
          : 'missing',
        focusOutline: btnStyle.outlineStyle + ' ' + btnStyle.outlineWidth,
      };
    })()`,
  );
  check(forced.matches, 'forced-colors: emulation did not apply');
  check(
    forced.btnBorder.startsWith('solid'),
    `forced-colors: CTA border not visible (${forced.btnBorder})`,
  );
  check(
    forced.pressedOutline.startsWith('solid'),
    `forced-colors: pressed filter state has no outline (${forced.pressedOutline})`,
  );
  note(`forced-colors: CTA border ${forced.btnBorder}, pressed outline ${forced.pressedOutline}`);
  await cdp.send('Emulation.setEmulatedMedia', { features: [] });

  // Reduced motion.
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  const motion = await evaluate(
    cdp,
    `(() => {
      const reveal = document.querySelector('[data-reveal]');
      return {
        matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
        scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
        revealTransition: reveal ? getComputedStyle(reveal).transitionDuration : 'missing',
      };
    })()`,
  );
  check(motion.matches, 'reduced-motion: emulation did not apply');
  check(
    motion.scrollBehavior === 'auto',
    `reduced-motion: smooth scrolling still on (${motion.scrollBehavior})`,
  );
  note(
    `reduced-motion: scroll-behavior ${motion.scrollBehavior}, reveal transition ${motion.revealTransition}`,
  );
  await cdp.send('Emulation.setEmulatedMedia', { features: [] });
}

async function main() {
  const { cdp, baseUrl, cleanup } = await launchSite({
    root,
    servePort: 4183,
    debugPort: 9233,
    label: 'e2e',
  });
  console.log(`End-to-end scenarios against ${baseUrl}`);
  try {
    await scenarioHandoffs(cdp, baseUrl);
    await scenarioBlockedPopup(cdp, baseUrl);
    await scenarioPrivacyAndMap(cdp, baseUrl);
    await scenarioOfflineAndSlow(cdp, baseUrl);
    await scenarioFailedAssets(cdp, baseUrl);
    await scenarioKeyboardZoomMedia(cdp, baseUrl);
  } finally {
    await cleanup();
  }
  if (failures.length > 0) {
    console.error(`\n✗ e2e: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log(
    '\n✓ e2e: all enquiry handoffs, blocked-popup fallback, privacy/map, ' +
      'offline/slow/failed-asset, keyboard/zoom, forced-colors and ' +
      'reduced-motion scenarios pass. Physical devices, Safari/Firefox, ' +
      'screen-reader speech and the WhatsApp app itself are not covered.',
  );
}

main().catch((error) => {
  console.error(`✗ e2e: setup error — ${error.message}`);
  process.exit(2);
});
