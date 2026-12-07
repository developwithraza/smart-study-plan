// Build-time prerender entry (used only by scripts/prerender.mjs, never shipped to browsers).
// Renders the PUBLIC pages to static HTML so crawlers (Google, AdSense) see real content
// instead of an empty <div id="root">.
import { renderToString } from 'react-dom/server'
import { StaticRouter, Routes, Route } from 'react-router'
import { HelmetProvider } from 'react-helmet-async'
import { ThemeProvider } from './context/ThemeContext'
import Home from './pages/Home'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsAndConditions from './pages/TermsAndConditions'
import Contact from './pages/Contact'
import Guides from './pages/Guides'
import GuideArticle from './pages/GuideArticle'
import NotFound from './pages/NotFound'
import Sitemap from './pages/Sitemap'
import { guides } from './data/guides'

export const routes = [
  '/',
  '/privacy-policy',
  '/terms-and-conditions',
  '/contact',
  '/guides',
  '/sitemap',
  ...guides.map(g => `/guides/${g.slug}`),
]

export { guides }

export function render(url) {
  return renderToString(
    <HelmetProvider>
      <ThemeProvider>
        <StaticRouter location={url}>
          <Routes>
            <Route path="/"                     element={<Home />} />
            <Route path="/privacy-policy"       element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/contact"              element={<Contact />} />
            <Route path="/guides"               element={<Guides />} />
            <Route path="/guides/:slug"         element={<GuideArticle />} />
            <Route path="/sitemap"              element={<Sitemap />} />
            <Route path="*"                     element={<NotFound />} />
          </Routes>
        </StaticRouter>
      </ThemeProvider>
    </HelmetProvider>
  )
}
