#!/usr/bin/env node
/**
 * Static server for Lighthouse CI that mirrors GitHub Pages:
 * gzip compression for text assets and immutable caching for
 * hashed /assets files. `python3 -m http.server` serves everything
 * uncompressed, which mis-models production transfer sizes under
 * Lighthouse's simulated throttling (116 kB HTML vs 19 kB gzipped)
 * and depresses the mobile performance score for a reason that
 * does not exist in production. Thresholds are unchanged.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const root = join(process.cwd(), 'dist');
const port = Number(process.env.PORT ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};
const COMPRESSIBLE = new Set([
  '.html',
  '.css',
  '.js',
  '.json',
  '.webmanifest',
  '.svg',
  '.txt',
  '.xml',
]);

createServer((req, res) => {
  let pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = normalize(join(root, pathname));
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end('Not found');
    return;
  }
  const ext = extname(file);
  const headers = {
    'content-type': TYPES[ext] ?? 'application/octet-stream',
    'cache-control': pathname.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=600',
  };
  const stream = createReadStream(file);
  if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    res.writeHead(200, { ...headers, 'content-encoding': 'gzip', vary: 'accept-encoding' });
    stream.pipe(createGzip()).pipe(res);
  } else {
    res.writeHead(200, { ...headers, 'content-length': statSync(file).size });
    stream.pipe(res);
  }
}).listen(port, () => {
  console.log(`Serving HTTP dist (gzip, GitHub Pages parity) on port ${port}`);
});
