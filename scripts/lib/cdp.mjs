/**
 * Shared headless-Chrome plumbing for the visual regression scripts
 * (check-text-fit.mjs, check-screenshots.mjs). Zero dependencies:
 * Node >= 20 global fetch + WebSocket is all CDP needs.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function findChrome() {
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

export async function waitForHttp(url, timeoutMs, label) {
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
export function connectCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    const eventHandlers = new Map();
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
        /** Subscribe to CDP events (e.g. Network.requestWillBeSent). */
        on(method, handler) {
          if (!eventHandlers.has(method)) eventHandlers.set(method, []);
          eventHandlers.get(method).push(handler);
        },
      });
    });
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method && eventHandlers.has(msg.method)) {
        for (const handler of eventHandlers.get(msg.method)) handler(msg.params);
      }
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
 * Serve dist/ (unless BASE_URL set) and launch headless Chrome.
 * Returns { cdp, baseUrl, cleanup } — always await cleanup().
 */
export async function launchSite({ root, servePort, debugPort, label }) {
  const chromePath = findChrome();
  if (!chromePath) {
    console.error(
      `✗ ${label}: no Chrome/Chromium binary found.\n` +
        '  Install Chrome or set CHROME_PATH=/path/to/chrome.\n' +
        '  CI provides it via browser-actions/setup-chrome (see .github/workflows/visual.yml).',
    );
    process.exit(2);
  }

  let server = null;
  let baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    if (!existsSync(join(root, 'dist', 'index.html'))) {
      console.error(`✗ ${label}: dist/index.html missing — run npm run build first.`);
      process.exit(2);
    }
    server = spawn(process.execPath, [join(root, 'scripts', 'serve-dist.mjs')], {
      cwd: root,
      env: { ...process.env, PORT: String(servePort) },
      stdio: 'ignore',
    });
    baseUrl = `http://127.0.0.1:${servePort}/`;
    await waitForHttp(baseUrl, 10_000, 'dist server');
  }

  const profileDir = mkdtempSync(join(tmpdir(), `wildhub-${label}-`));
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox', // required in CI containers / root sandboxes
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profileDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  const listRes = await waitForHttp(
    `http://127.0.0.1:${debugPort}/json/list`,
    15_000,
    'Chrome DevTools endpoint',
  );
  const targets = await listRes.json();
  const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!page) throw new Error('no debuggable page target from Chrome');
  const cdp = await connectCdp(page.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const cleanup = async () => {
    cdp?.close();
    chrome.kill('SIGTERM');
    server?.kill('SIGTERM');
    // Chrome may still be flushing its profile; cleanup must never fail
    // the assertions (ENOTEMPTY race seen in CI geometry run #1).
    await sleep(500);
    try {
      rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // Temp profile left behind in CI is harmless.
    }
  };

  return { cdp, baseUrl, cleanup };
}

/** Navigate and wait for load + webfonts (fallback metrics lie). */
export async function gotoReady(cdp, url) {
  await cdp.send('Page.navigate', { url });
  const ready = await cdp.send('Runtime.evaluate', {
    expression: `new Promise((resolve) => {
      const done = () => document.fonts.ready.then(() => resolve(document.readyState));
      if (document.readyState === 'complete') done();
      else window.addEventListener('load', done, { once: true });
    })`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (ready.exceptionDetails) throw new Error(`page load failed: ${url}`);
}

export async function evaluate(cdp, expression) {
  const { result, exceptionDetails } = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) {
    throw new Error(
      `in-page evaluation failed: ${exceptionDetails.exception?.description ?? 'unknown'}`,
    );
  }
  return result.value;
}
