import { Link } from 'react-router-dom'
import LandingNavbar from '../components/LandingNavbar'
import SEO from '../components/SEO'

// Real "not found" page instead of silently redirecting to "/" (which crawlers treat as a soft 404).
export default function NotFound() {
  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen transition-colors duration-200">
      <SEO title="Page not found – Smart Study" noindex />
      <LandingNavbar />
      <main className="max-w-xl mx-auto px-4 pt-36 pb-20 text-center">
        <p className="text-6xl">🧭</p>
        <h1 className="text-3xl font-extrabold text-gray-800 dark:text-white mt-4">Page not found</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-3">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link to="/" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl transition">Go to Home</Link>
          <Link to="/guides" className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold px-5 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition">Read study guides</Link>
        </div>
      </main>
    </div>
  )
}
