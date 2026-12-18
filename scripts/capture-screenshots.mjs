#!/usr/bin/env node
/**
 * Responsive screenshot capture + sanity gate (v5.1, items 09/27).
 *
 * Captures the built site in headless Chrome at the eight viewports
 * from the v5 verification report and fails on horizontal overflow,
 * missing page landmarks, or blank/tiny captures. CI uploads the PNGs
 * as a workflow artifact so every run leaves visual evidence; pixel
 * baseline diffing still needs committed baselines from a pinned
 * browser/OS, which is tracked in docs/V5_VERIFICATION.md.
 *
 * Zero dependencies, same CDP approach as scripts/check-text-fit.mjs.
 * Usage: npm run build && npm run test:screenshots
 * Env: CHROME_PATH, BASE_URL, SCREENSHOT_DIR (default artifacts/screenshots)
 * Exit: 0 pass · 1 capture/assertion failure · 2 Chrome/setup error
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];
const SERVE_PORT = 4180;
const DEBUG_PORT = 9230;
const OUT_DIR = process.env.SCREENSHOT_DIR ?? join(root, 'artifacts', 'screenshots');
const MIN_PNG_BYTES = 10_000;

function findChrome() {
  // Windows installs live under Program Files / LocalAppData; elsewhere
  // the usual Unix/macOS locations apply. CHROME_PATH always wins.
  const windowsRoots = [
    process.env.ProgramFiles,
    process.env['ProgramFiles(x86)'],
    process.env.LOCALAPPDATA,
  ].filter(Boolean);
  const candidates = [
    process.env.CHROME_PATH,
    ...windowsRoots.flatMap((dir) => [
      join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(dir, 'Chromium', 'Application', 'chrome.exe'),
    ]),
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
  const names =
    process.platform === 'win32'
      ? ['chrome.exe', 'chromium.exe', 'google-chrome.exe']
      : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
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

async function main() {
  const chromePath = findChrome();
  if (!chromePath) {
    console.error(
      '✗ screenshots: no Chrome/Chromium binary found.\n' +
        '  Install Chrome or set CHROME_PATH=/path/to/chrome.',
    );
    process.exit(2);
  }

  let server = null;
  let baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    if (!existsSync(join(root, 'dist', 'index.html'))) {
      console.error('✗ screenshots: dist/index.html missing — run npm run build first.');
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

  mkdirSync(OUT_DIR, { recursive: true });
  const profileDir = mkdtempSync(join(tmpdir(), 'wildhub-screenshots-'));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--force-prefers-reduced-motion',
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

    for (const { width, height } of VIEWPORTS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 768,
      });
      await cdp.send('Page.navigate', { url: baseUrl });
      const ready = await cdp.send('Runtime.evaluate', {
        expression: `new Promise((resolve) => {
          const done = () => document.fonts.ready.then(() => resolve(document.readyState));
          if (document.readyState === 'complete') done();
          else window.addEventListener('load', done, { once: true });
        })`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (ready.exceptionDetails) throw new Error(`page load failed at ${width}x${height}`);
      // Freeze motion so captures are comparable run to run.
      await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const style = document.createElement('style');
          style.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}';
          document.head.appendChild(style);
          window.scrollTo(0, 0);
        })()`,
        returnByValue: true,
      });
      await sleep(300);

      const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
        expression: `(() => ({
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          landmarks: ['header', 'main', 'footer'].filter(
            (tag) => document.querySelector(tag),
          ),
          hero: Boolean(document.querySelector('.hero-line')),
        }))()`,
        returnByValue: true,
      });
      if (exceptionDetails) {
        failures.push(`${width}x${height}: in-page check threw`);
        continue;
      }
      const m = result.value;
      if (m.scrollWidth > m.innerWidth + 1) {
        failures.push(
          `${width}x${height}: horizontal overflow — scrollWidth ${m.scrollWidth} > innerWidth ${m.innerWidth}`,
        );
      }
      if (m.landmarks.length !== 3 || !m.hero) {
        failures.push(
          `${width}x${height}: missing landmarks/hero (landmarks=${m.landmarks.join(',')}, hero=${m.hero})`,
        );
      }

      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      });
      const png = Buffer.from(shot.data, 'base64');
      const isPng =
        png.length > 8 && png[0] === 0x89 && png[1] === 0x50 && png[2] === 0x4e && png[3] === 0x47;
      if (!isPng || png.length < MIN_PNG_BYTES) {
        failures.push(
          `${width}x${height}: capture looks blank/invalid (${png.length} bytes, png=${isPng})`,
        );
      }
      const file = join(OUT_DIR, `homepage-${width}x${height}.png`);
      writeFileSync(file, png);
      console.log(`  ${width}x${height}: ${png.length} bytes -> ${file}`);
    }
  } finally {
    cdp?.close();
    chrome.kill('SIGTERM');
    server?.kill('SIGTERM');
    await sleep(500);
    try {
      rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // Temp profile left behind in CI is harmless.
    }
  }

  if (failures.length > 0) {
    console.error(`✗ screenshots: ${failures.length} failure(s)`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }
  console.log(`✓ screenshots: ${VIEWPORTS.length} viewports captured, no overflow/blank frames`);
}

main().catch((error) => {
  console.error(`✗ screenshots: ${error.message}`);
  process.exit(2);
});
