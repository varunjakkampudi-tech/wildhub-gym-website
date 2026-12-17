#!/usr/bin/env node
/**
 * Hero text-fit geometry regression test (v5).
 *
 * Why: the hero headline uses nowrap lines sized in vw. A font-metric
 * or copy change can silently push a line past the viewport edge on
 * narrow phones — unit tests and the content validator cannot see
 * layout. This script measures real rendered geometry in headless
 * Chrome at common phone widths and fails if any hero line/eyebrow
 * extends beyond the viewport, or if the page scrolls horizontally.
 *
 * Zero dependencies by design (the site ships zero runtime deps and
 * devDeps stay minimal): Node >= 20 provides global fetch + WebSocket,
 * which is all the Chrome DevTools Protocol needs. No puppeteer.
 *
 * Usage:  npm run build && npm run test:geometry
 * Env:    CHROME_PATH  explicit Chrome/Chromium binary (CI sets this
 *                      from browser-actions/setup-chrome output)
 *         BASE_URL     test an already-served origin instead of
 *                      spawning scripts/serve-dist.mjs on dist/
 * Exit:   0 pass · 1 geometry failure · 2 Chrome not found / setup error
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTHS = [320, 360, 375, 390, 412, 430];
const SELECTORS = ['.hero-line', '.hero-eyebrow'];
// 1px tolerance both sides: sub-pixel rounding of vw-sized italic
// display type must not flake the gate; real overflow is tens of px.
const TOLERANCE_PX = 1;
const SERVE_PORT = 4179;
const DEBUG_PORT = 9229;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    for (const name of names) {
      const candidate = join(dir, name);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForHttp(url, timeoutMs, label) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {
      // not up yet
    }
    await sleep(200);
  }
  throw new Error(`timed out waiting for ${label} at ${url}`);
}

/** Minimal CDP client over the page target's WebSocket. */
function connectCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    let nextId = 1;
    ws.addEventListener('error', () => reject(new Error('CDP WebSocket error')));
    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close: () => ws.close(),
      });
    });
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`${msg.error.message} (${msg.error.code})`));
        else res(msg.result);
      }
    });
  });
}

/**
 * In-page measurement. Range rects measure the actual glyphs (an
 * element box can be full-width while its text overflows, and vice
 * versa with centred/italic type), so both are reported; the glyph
 * rect is what must fit.
 */
const MEASURE = `(() => {
  const out = { innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth, items: [] };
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
  return out;
})()`;

async function main() {
  const chromePath = findChrome();
  if (!chromePath) {
    console.error(
      '✗ geometry: no Chrome/Chromium binary found.\n' +
        '  Install Chrome or set CHROME_PATH=/path/to/chrome.\n' +
        '  CI provides it via browser-actions/setup-chrome (see .github/workflows/visual.yml).',
    );
    process.exit(2);
  }

  let server = null;
  let baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    if (!existsSync(join(root, 'dist', 'index.html'))) {
      console.error('✗ geometry: dist/index.html missing — run npm run build first.');
      process.exit(2);
    }
    server = spawn(process.execPath, [join(root, 'scripts', 'serve-dist.mjs')], {
      cwd: root,
      env: { ...process.env, PORT: String(SERVE_PORT) },
      stdio: 'ignore',
    });
    baseUrl = `http://127.0.0.1:${SERVE_PORT}/`;
    await waitForHttp(baseUrl, 10_000, 'dist server');
  }

  const profileDir = mkdtempSync(join(tmpdir(), 'wildhub-geometry-'));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox', // required in CI containers / root sandboxes
      '--hide-scrollbars',
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${profileDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  const failures = [];
  let cdp = null;
  try {
    const listRes = await waitForHttp(
      `http://127.0.0.1:${DEBUG_PORT}/json/list`,
      15_000,
      'Chrome DevTools endpoint',
    );
    const targets = await listRes.json();
    const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    if (!page) throw new Error('no debuggable page target from Chrome');
    cdp = await connectCdp(page.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    for (const width of WIDTHS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height: 844,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await cdp.send('Page.navigate', { url: baseUrl });
      // Wait for load + webfonts: measuring with fallback metrics is
      // exactly the false-pass this test exists to prevent.
      const ready = await cdp.send('Runtime.evaluate', {
        expression: `new Promise((resolve) => {
          const done = () => document.fonts.ready.then(() => resolve(document.readyState));
          if (document.readyState === 'complete') done();
          else window.addEventListener('load', done, { once: true });
        })`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (ready.exceptionDetails) throw new Error(`page load failed at ${width}px`);

      const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
        expression: MEASURE,
        returnByValue: true,
      });
      if (exceptionDetails) {
        failures.push(`${width}px: measurement threw in page`);
        continue;
      }
      const m = result.value;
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
      console.log(
        `  ${width}px: innerWidth=${m.innerWidth} scrollWidth=${m.scrollWidth} ` +
          m.items
            .map((i) => `${i.selector} ${i.glyphLeft.toFixed(0)}..${i.glyphRight.toFixed(0)}`)
            .join(' · '),
      );
    }
  } finally {
    cdp?.close();
    chrome.kill('SIGTERM');
    server?.kill('SIGTERM');
    // Chrome may still be flushing its profile; cleanup must never fail the
    // geometry assertions (ENOTEMPTY race seen in CI run #1).
    await new Promise((resolve) => setTimeout(resolve, 500));
    try {
      rmSync(profileDir, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      });
    } catch {
      // Temp profile left behind in CI is harmless.
    }
  }

  if (failures.length > 0) {
    console.error(`\n✗ geometry: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log(`✓ geometry: hero text fits at ${WIDTHS.join('/')}px, no horizontal overflow`);
}

main().catch((error) => {
  console.error(`✗ geometry: setup error — ${error.message}`);
  process.exit(2);
});
