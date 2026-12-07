import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

const APK_URL = 'https://expo.dev/artifacts/eas/ZNGh1UJ1cv9N-poFNCdFZJNuTw5bvL8GdNKhHA_MlvA.apk'

// Absolute paths so these links also work from /guides, /privacy-policy, etc.
const navLinks = [
  { label: 'About',        href: '/#about'      },
  { label: 'Features',     href: '/#features'   },
  { label: 'How to Use',   href: '/#how-to-use' },
  { label: 'Study Guides', href: '/guides'      },
  { label: 'Contact',      href: '/contact'     },
]

export default function LandingNavbar() {
  const { dark, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-200">
      <div className="mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <img
            src={dark ? '/dark-logo-bg.png' : '/light-logo-bg.png'}
            alt="Smart Study"
            className="h-10 w-auto rounded-xl object-contain"
          />
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden md:flex items-center gap-1">
          {navLinks.map(l => (
            <li key={l.label}>
              <a
                href={l.href}
                className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-800 transition"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition text-lg"
            title={dark ? 'Switch to Light' : 'Switch to Dark'}
          >
            {dark ? '☀️' : '🌙'}
          </button>

          {/* Download APK */}
          <a
            href={APK_URL}
            download
            className="hidden sm:flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-3 py-2 rounded-lg transition"
          >
            📱 Download App
          </a>

          {/* Login */}
          <Link
            to="/login"
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
          >
            Login
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            aria-label="Toggle menu"
          >
            <span className={`block w-5 h-0.5 bg-gray-600 dark:bg-gray-300 transition-transform ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-5 h-0.5 bg-gray-600 dark:bg-gray-300 transition-opacity ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-gray-600 dark:bg-gray-300 transition-transform ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-6 py-4">
          <ul className="space-y-1">
            {navLinks.map(l => (
              <li key={l.label}>
                <a
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-800 transition"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={APK_URL}
                download
                className="block mt-2 text-center bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-3 py-2.5 rounded-lg transition"
              >
                📱 Download App
              </a>
            </li>
          </ul>
        </div>
      )}
    </nav>
  )
}
