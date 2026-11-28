import fs from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))
const staticDir = resolve(rootDir, 'static')
const marketingDevDir = resolve(rootDir, 'site/dist')
const marketingPreviewDir = resolve(rootDir, 'dist')

const APP_BASE = process.env.DEPLOY_BASE || '/app/'
const appBasePath = APP_BASE.replace(/\/$/, '') || '/app'

const MARKETING_PAGES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/packages', 'packages.html'],
  ['/packages.html', 'packages.html'],
  ['/about', 'about.html'],
  ['/about.html', 'about.html'],
  ['/story', 'story.html'],
  ['/story.html', 'story.html'],
  ['/contact', 'contact.html'],
  ['/contact.html', 'contact.html'],
  ['/support', 'support.html'],
  ['/support.html', 'support.html'],
])

const MARKETING_ROOT_FILES = new Set([
  '/favicon.ico',
  '/favicon-16.png',
  '/favicon-32.png',
  '/robots.txt',
  '/sitemap.xml',
  '/sitemap-index.xml',
])

function isAppPath(pathname) {
  return (
    pathname === appBasePath ||
    pathname === `${appBasePath}/` ||
    pathname.startsWith(`${appBasePath}/`)
  )
}

function hasFileExtension(pathname) {
  const lastSegment = pathname.split('/').pop() ?? ''
  return /\.[a-zA-Z0-9]+$/.test(lastSegment)
}

function contentTypeFor(filePath) {
  const ext = filePath.split('.').pop()?.toLowerCase() ?? ''
  const types = {
    css: 'text/css; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    svg: 'image/svg+xml',
    html: 'text/html; charset=utf-8',
    png: 'image/png',
    ico: 'image/x-icon',
    webp: 'image/webp',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    xml: 'application/xml; charset=utf-8',
    txt: 'text/plain; charset=utf-8',
  }
  return types[ext] ?? 'application/octet-stream'
}

function sendFile(filePath, res) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return false
  res.statusCode = 200
  res.setHeader('Content-Type', contentTypeFor(filePath))
  res.end(fs.readFileSync(filePath))
  return true
}

function sendFromDir(root, pathname, res) {
  const relativePath = pathname.replace(/^\//, '')
  const filePath = resolve(root, relativePath)
  if (!filePath.startsWith(root)) return false
  return sendFile(filePath, res)
}

function marketingRoot(mode) {
  return mode === 'preview' ? marketingPreviewDir : marketingDevDir
}

function serveMarketingPage(pathname, mode, res) {
  const page = MARKETING_PAGES.get(pathname)
  if (!page) return false
  return sendFromDir(marketingRoot(mode), `/${page}`, res)
}

function siteRoutingMiddleware(mode) {
  return (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const pathname = url.pathname
    const root = marketingRoot(mode)

    if (MARKETING_ROOT_FILES.has(pathname) && sendFromDir(root, pathname, res)) return
    if (
      (pathname.startsWith('/images/') ||
        pathname.startsWith('/icons/') ||
        pathname.startsWith('/_astro/')) &&
      sendFromDir(root, pathname, res)
    ) {
      return
    }
    if (serveMarketingPage(pathname, mode, res)) return

    if (isAppPath(pathname)) {
      const isViteInternal =
        pathname.startsWith(`${appBasePath}/@`) ||
        pathname.startsWith(`${appBasePath}/node_modules/`) ||
        pathname.startsWith(`${appBasePath}/src/`)
      const isBuiltAsset = pathname.startsWith(`${appBasePath}/assets/`)

      if (!isViteInternal && !isBuiltAsset && !hasFileExtension(pathname)) {
        req.url = `${appBasePath}/app.html${url.search}`
      }
    }

    next()
  }
}

function siteRoutingPlugin() {
  return {
    name: 'site-routing',
    configureServer(server) {
      server.middlewares.use(siteRoutingMiddleware('dev'))
    },
    configurePreviewServer(server) {
      server.middlewares.use(siteRoutingMiddleware('preview'))
    },
    closeBundle() {
      const distApp = resolve(rootDir, 'dist/app')
      const distIcons = resolve(distApp, 'icons')
      fs.mkdirSync(distIcons, { recursive: true })
      for (const file of ['favicon.ico', 'favicon-16.png', 'favicon-32.png']) {
        const src = resolve(staticDir, file)
        if (fs.existsSync(src)) fs.copyFileSync(src, resolve(distApp, file))
      }
      const apple = resolve(staticDir, 'icons/apple-touch-icon.png')
      if (fs.existsSync(apple)) {
        fs.copyFileSync(apple, resolve(distIcons, 'apple-touch-icon.png'))
      }
    },
  }
}

export default defineConfig({
  base: APP_BASE,
  publicDir: staticDir,
  server: { port: 5173 },
  plugins: [vue(), tailwindcss(), siteRoutingPlugin()],
  build: {
    rollupOptions: {
      input: resolve(rootDir, 'app.html'),
    },
  },
})