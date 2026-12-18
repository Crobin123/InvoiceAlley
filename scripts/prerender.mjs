// Pre-renders every page to static HTML after `vite build`, and writes sitemap.xml and robots.txt.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import crypto from 'node:crypto'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')
const { render, allRoutes, SITE } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function page(urlPath) {
  const { html, meta } = render(urlPath)
  const canonical = SITE + meta.path
  const head = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? '<meta name="robots" content="noindex, follow" />' : `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="InvoiceAlley" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${SITE}/og-image.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${SITE}/og-image.png" />`,
    ...meta.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ')
  return template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
}

let count = 0
// A fingerprint of each public page's content, so a deploy can tell search engines (IndexNow) which pages changed.
const fingerprints = {}
for (const r of allRoutes()) {
  const out = path.join(dist, r.path, 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const { html, meta } = render(r.path)
  if (r.sitemap) fingerprints[r.path] = crypto.createHash('sha256').update(meta.title + meta.description + JSON.stringify(meta.jsonLd) + html).digest('hex').slice(0, 16)
  fs.writeFileSync(out, page(r.path))
  count++
}
fs.writeFileSync(path.join(dist, 'indexnow-state.json'), JSON.stringify(fingerprints, null, 1))
// GitHub Pages serves 404.html for unknown addresses.
fs.writeFileSync(path.join(dist, '404.html'), page('/this-page-does-not-exist/'))

const today = new Date().toISOString().slice(0, 10)
const urls = allRoutes()
  .filter((r) => r.sitemap)
  .map((r) => `  <url><loc>${SITE}${r.path}</loc><lastmod>${today}</lastmod><priority>${r.priority}</priority></url>`)
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /documents/\nDisallow: /clients/\nDisallow: /settings/\n\nSitemap: ${SITE}/sitemap.xml\n`)
// Offline support: list every page and file (except the many optional font subsets) for the service worker.
const precache = ['/']
const walk = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name)
    if (f.isDirectory()) walk(full)
    else {
      const rel = '/' + path.relative(dist, full).split(path.sep).join('/')
      if (/\.(woff2?|map)$/.test(rel) || /^\/(sw\.js|404\.html|og-image\.png|robots\.txt|sitemap\.xml|indexnow-state\.json|[0-9a-f]{32}\.txt)$/.test(rel)) continue
      if (rel.endsWith('/index.html')) precache.push(rel.slice(0, -'index.html'.length))
      else precache.push(rel)
    }
  }
}
walk(dist)
const sw = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8')
  .replace('__VERSION__', Date.now().toString(36))
  .replace('__PRECACHE__', JSON.stringify([...new Set(precache)]))
fs.writeFileSync(path.join(dist, 'sw.js'), sw)

fs.rmSync(ssrDir, { recursive: true, force: true })
console.log(`Pre-rendered ${count} pages + 404, sitemap.xml (${urls.length} URLs), robots.txt, offline cache of ${precache.length} files`)
