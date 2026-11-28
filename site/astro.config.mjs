import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://tonymelek.github.io/coptic-synaxis';

// Marketing pages live at the site root; `DEPLOY_BASE` prefixes them for
// GitHub Pages project sites (e.g. `/coptic-synaxis/`).
const BASE = (process.env.DEPLOY_BASE || '/').replace(/\/$/, '') || '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  outDir: './dist',
  publicDir: '../static',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'monthly',
      priority: 0.7,
    }),
  ],
});
