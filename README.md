# Coptic Synaxis

Liturgical companion for the Coptic Orthodox year: feast and season timeline, the day's katamaros reading references, and bilingual Bible text.

**npm package name:** `coptic-synaxis` (private app)

Built with **Vue 3**, **Vite**, **Vue Router**, and **Tailwind CSS**. Calendar and scripture logic come from open npm packages so other apps can reuse the same behavior.

## Packages

| Package                                                                    | Role                                                           |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| [`coptic-readings`](https://www.npmjs.com/package/coptic-readings)         | Date → feast, tune, Coptic calendar fields, and katamaros refs |
| [`bible-citation-text`](https://www.npmjs.com/package/bible-citation-text) | Citation string → English / Arabic verse text                  |

Psalm notes: use `psalm` to fetch text; `psalm_coptic_ref` is display-only (Coptic numbering).

## Site layout

Marketing pages live at the site root. The Vue app is under `/app/`.

| Path              | What                                         |
| ----------------- | -------------------------------------------- |
| `/`               | Home                                         |
| `/packages.html`  | Install snippets                             |
| `/about.html`     | About                                        |
| `/story.html`     | History behind                               |
| `/contact.html`   | Bugs & feedback                              |
| `/support.html`   | Donations                                    |
| `/app/`           | Today's readings + year feasts               |
| `/app/bible`      | Free Bible lookup                            |
| `/app/view`       | Passage viewer (`?day=&reading=` or `?ref=`) |
| `/app/playground` | Live package playground                      |

## Develop

```bash
pnpm install
pnpm dev
```

- Marketing: [http://localhost:5173/](http://localhost:5173/)
- App: [http://localhost:5173/app/](http://localhost:5173/app/)

```bash
pnpm build
pnpm preview
```

Production build (`pnpm build:pages`) builds Astro marketing into `site/dist/` and the Vue SPA into `dist/`, then merges them into `dist/` for GitHub Pages deployment under `base: '/app/'`.

## GitHub Pages

Pushes to `main` run [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) and publish `dist/` to GitHub Pages.

- Site: `https://tonymelek.github.io/coptic-synaxis/` (project repo base path)
- App: `https://tonymelek.github.io/coptic-synaxis/app/`

Local Pages-shaped build:

```bash
GITHUB_REPOSITORY=tonymelek/coptic-synaxis pnpm run build:pages
pnpm preview  # optional smoke test
```

## Stack notes

- Entry: `app.html` (SPA), marketing pages in `pages/` built as Vite MPA entries
- Shared design tokens in `tokens/theme.json` → consumed by both app and marketing builds
- Vite config: `base: '/'` locally, `base: '/coptic-synaxis/'` for Pages; router base `/app/`
- Shared branding with [coptic-tools](https://github.com/tonymelek/coptic-tools) (logo + favicons)

## Scripts

| Script             | Description                                         |
| ------------------ | --------------------------------------------------- |
| `pnpm dev`         | Start dev server (marketing at `/`, app at `/app/`) |
| `pnpm build`       | Production build (base `/`)                         |
| `pnpm build:pages` | GitHub Pages build (base `/coptic-synaxis/`)        |
| `pnpm lint`        | Run ESLint                                          |
| `pnpm format`      | Format with Prettier                                |
