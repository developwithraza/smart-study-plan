import { Link } from 'react-router-dom'
import { openCookieSettings } from '../utils/consent'

// Lightweight footer for public content pages (guides): gives crawlers and
// visitors clear navigation to every important public page.
export default function SiteFooter() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 py-8 px-4 border-t border-gray-800">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
        <p>&copy; {new Date().getFullYear()} Smart Study. All rights reserved.</p>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          <Link to="/" className="hover:text-indigo-400">Home</Link>
          <Link to="/guides" className="hover:text-indigo-400">Study Guides</Link>
          <Link to="/contact" className="hover:text-indigo-400">Contact</Link>
          <Link to="/privacy-policy" className="hover:text-indigo-400">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="hover:text-indigo-400">Terms &amp; Conditions</Link>
          <Link to="/sitemap" className="hover:text-indigo-400">Sitemap</Link>
          <button type="button" onClick={openCookieSettings} className="hover:text-indigo-400">Cookie settings</button>
        </nav>
      </div>
    </footer>
  )
}
