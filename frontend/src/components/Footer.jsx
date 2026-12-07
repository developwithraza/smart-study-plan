import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { openCookieSettings } from '../utils/consent'

const year = new Date().getFullYear()

// ── Visitor counter using localStorage ──
// Each unique browser session that opens the app increments the count.
// The count is stored in localStorage so it persists across refreshes.
function getVisitorCount() {
  try {
    const stored = localStorage.getItem('visitorCount')
    const count  = stored ? parseInt(stored, 10) : 0
    const visited = sessionStorage.getItem('visited')
    if (!visited) {
      const newCount = count + 1
      localStorage.setItem('visitorCount', String(newCount))
      sessionStorage.setItem('visited', '1')
      return newCount
    }
    return count
  } catch {
    return 0
  }
}

function formatCount(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000)    return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

export default function Footer() {
  const [count, setCount] = useState(0)
  const { dark } = useTheme()

  useEffect(() => {
    setCount(getVisitorCount())
  }, [])

  return (
    <footer
      className="mt-auto bg-neutral-950 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-200"
      role="contentinfo"
      aria-label="Site footer"
    >
      <div className=" mx-auto px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-2">
            <img
              src={dark ? '/light-logo-bg.png' : '/dark-logo-bg.png'}
              alt="Smart Study"
              className="h-8 w-auto rounded-lg object-contain"
            />
          </div>

          {/* Nav links */}
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1">
              {[
                { to: '/dashboard', label: 'Dashboard' },
                { to: '/planner',   label: 'Planner'   },
                { to: '/timer',     label: 'Timer'      },
                { to: '/analytics', label: 'Analytics'  },
                { to: '/settings',  label: 'Settings'   },
              ].map(l => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-xs text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={openCookieSettings} className="text-xs text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition">Cookie settings</button>
              </li>
                {/* Visitor counter */}
            <div className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 rounded-full px-3 py-1">
              <span className="text-xs" aria-hidden="true">👁️</span>
              <motion.span
                key={count}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400"
              >
                {formatCount(count)}
              </motion.span>
              <span className="text-xs text-indigo-500 dark:text-indigo-400">visitors</span>
            </div>
            </ul>
            
          </nav>

          {/* Right side: visitor + credit */}
          <div className="flex flex-col items-center sm:items-end gap-1">

          

            {/* Copyright */}
            <p className="text-xs text-gray-400 dark:text-gray-500">
              &copy; {year} StudyPlan. All rights reserved.
            </p>

            {/* Dev credit */}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Developed by{' '}
              <a
                href="https://github.com/amirwebdev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                aria-label="Visit Amir WebDev profile"
              >
                Amir WebDev
              </a>{' '}
              🚀
            </p>
          </div>

        </div>
      </div>
    </footer>
  )
}
