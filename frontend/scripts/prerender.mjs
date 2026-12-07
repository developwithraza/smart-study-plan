// Post-build step: turns public routes into static HTML files so that crawlers
// (Googlebot, the AdSense reviewer) receive real content, a per-page <title>,
// description and canonical — instead of the same empty shell for every URL.
//
// Output (in dist/):
//   index.html                    → prerendered home page
//   <route>/index.html            → prerendered public pages and guides
//   200.html                      → untouched SPA shell (fallback for app routes like /dashboard)
//   404.html                      → prerendered "page not found"
//   sitemap.xml                   → generated from the route list
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root    = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist    = path.join(root, 'dist')
const ssrDir  = path.join(root, 'dist-ssr')
const SITE    = 'https://razasmartstudy.in'

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const { render, routes, guides } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)

// Keep the empty shell for client-only routes (dashboard, planner, …)
fs.writeFileSync(path.join(dist, '200.html'), template.replace('<!--app-html-->', ''))

// React 19 renders <Helmet> tags inline; pull them out so they can go in <head>.
const HEAD_TAG = /<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*rel="canonical"[^>]*>/g

// framer-motion renders the "initial" state (opacity:0, offset transforms) into inline
// styles. Strip those so the static HTML is visible to crawlers and before JS loads.
function stripMotionStyles(html) {
  return html.replace(/ style="([^"]*)"/g, (full, css) => {
    const kept = css.split(';').filter(d => {
      const decl = d.trim().toLowerCase()
      if (!decl) return false
      if (/^opacity:\s*0(\.0+)?$/.test(decl)) return false
      if (decl.startsWith('transform:') && /(translate|scale|rotate)/.test(decl)) return false
      return true
    })
    return kept.length ? ` style="${kept.join(';')}"` : ''
  })
}

// Remove the default SEO tags from the template; each page supplies its own.
function stripDefaultHead(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta\s+name="(description|keywords|robots)"[\s\S]*?\/>\s*/g, '')
    .replace(/<meta\s+(property="og:[^"]+"|name="twitter:[^"]+")[\s\S]*?\/>\s*/g, '')
}

function renderPage(url) {
  let body = render(url)
  const headTags = body.match(HEAD_TAG) || []
  body = stripMotionStyles(body.replace(HEAD_TAG, ''))
  return stripDefaultHead(template)
    .replace('</head>', `  ${headTags.join('\n  ')}\n</head>`)
    .replace('<!--app-html-->', body)
}

function writeRoute(url, html) {
  const file = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  return path.relative(dist, file)
}

for (const url of routes) {
  const html = renderPage(url)
  if (!html.includes('<h1')) throw new Error(`Prerender of ${url} produced no <h1> — check the page renders on the server`)
  console.log(`  prerendered ${url.padEnd(55)} → ${writeRoute(url, html)}`)
}

fs.writeFileSync(path.join(dist, '404.html'), renderPage('/__not-found__'))
console.log('  prerendered 404.html')

// Sitemap: only indexable public pages (login/register/app pages are excluded on purpose)
const lastmod = Object.fromEntries(guides.map(g => [`/guides/${g.slug}`, g.updated]))
const today   = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(u => `  <url>
    <loc>${SITE}${u}</loc>
    <lastmod>${lastmod[u] || today}</lastmod>
  </url>`).join('\n')}
</urlset>
`
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
console.log(`  wrote sitemap.xml (${routes.length} URLs)`)

fs.rmSync(ssrDir, { recursive: true, force: true })
