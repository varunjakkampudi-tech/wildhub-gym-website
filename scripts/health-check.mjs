#!/usr/bin/env node
/**
 * Free uptime / health check for the live site.
 * Usage: node scripts/health-check.mjs [baseUrl]
 * Exit 0 = all checks passed, 1 = at least one failed.
 * No dependencies; uses the global fetch in Node 18+.
 */
const base = (
  process.argv[2] || 'https://varunjakkampudi-tech.github.io/wildhub-gym-website/'
).replace(/\/?$/, '/');

const checks = [
  { path: '', expect: 'WILDHUB', label: 'homepage' },
  { path: 'sitemap.xml', expect: '<urlset', label: 'sitemap' },
  { path: 'robots.txt', expect: 'Sitemap:', label: 'robots' },
];

let failed = 0;
for (const check of checks) {
  const url = base + check.path;
  const started = Date.now();
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
    const body = await res.text();
    const ok = res.ok && body.includes(check.expect);
    console.log(
      `${ok ? 'OK  ' : 'FAIL'} ${check.label} ${url} -> ${res.status} in ${Date.now() - started}ms`,
    );
    if (!ok) failed += 1;
  } catch (err) {
    console.log(`FAIL ${check.label} ${url} -> ${err.message}`);
    failed += 1;
  }
}
process.exit(failed === 0 ? 0 : 1);
