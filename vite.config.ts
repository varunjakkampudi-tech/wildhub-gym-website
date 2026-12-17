import { defineConfig } from 'vite';

/**
 * Base path strategy (GitHub Pages project site):
 * - Default './' (relative assets) works unchanged on a Pages project
 *   sub-path (/<repo>/), a custom domain root, and local preview —
 *   no rebuild needed when the hosting path changes.
 * - Override with VITE_BASE=/some/path/ if absolute asset URLs are
 *   ever required (e.g. behind a CDN that rewrites paths).
 */
export default defineConfig({
  base: process.env.VITE_BASE ?? './',
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    sourcemap: false,
    assetsInlineLimit: 4096,
  },
});
