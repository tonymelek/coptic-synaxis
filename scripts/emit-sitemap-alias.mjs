#!/usr/bin/env node
/**
 * Astro emits sitemap-index.xml + sitemap-0.xml (urlset with all page URLs).
 * Crawlers expect /sitemap.xml, so alias the single chunk (or the index for
 * multi-chunk sites) to that path inside the Astro outDir.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../site/dist',
);

if (!fs.existsSync(outDir)) {
  console.warn('emit-sitemap-alias: site/dist not found — run the Astro build first');
  process.exit(0);
}

const chunks = fs
  .readdirSync(outDir, { withFileTypes: true })
  .filter((e) => e.isFile() && /^sitemap-\d+\.xml$/.test(e.name))
  .map((e) => e.name)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

const source = chunks.length === 1 ? chunks[0] : 'sitemap-index.xml';
const sourcePath = path.join(outDir, source);

if (!fs.existsSync(sourcePath)) {
  console.warn('emit-sitemap-alias: no sitemap output found');
  process.exit(0);
}

fs.copyFileSync(sourcePath, path.join(outDir, 'sitemap.xml'));
console.log(`emit-sitemap-alias: wrote site/dist/sitemap.xml from ${source}`);
