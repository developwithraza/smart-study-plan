import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { getConsent, saveConsent, OPEN_EVENT } from '../utils/consent'

// Bottom cookie banner. Shown until the visitor chooses; can be reopened via
// openCookieSettings(). Renders nothing during prerendering (visibility is decided
// in an effect), so crawlers see the page content, not the banner.
export default function CookieConsent() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!getConsent()) setOpen(true)
    const reopen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, reopen)
    return () => window.removeEventListener(OPEN_EVENT, reopen)
  }, [])

  const choose = (ads) => {
    saveConsent(ads)
    setOpen(false)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-live="polite"
          aria-label="Cookie consent"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-0 inset-x-0 z-[60] p-3 sm:p-4"
        >
          <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              <p className="font-semibold text-gray-800 dark:text-white mb-1">🍪 We use cookies</p>
              <p>
                We use essential storage to keep you logged in and remember your theme. With your permission, our
                advertising partner Google also uses cookies to show personalised ads, which keep Smart Study free.
                If you decline, you will still see ads, but they won't be personalised.{' '}
                <Link to="/privacy-policy" className="text-indigo-600 dark:text-indigo-400 underline whitespace-nowrap">
                  Privacy Policy
                </Link>
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => choose(false)}
                className="flex-1 md:flex-none px-4 py-2 rounded-xl text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Reject non-essential
              </button>
              <button
                onClick={() => choose(true)}
                className="flex-1 md:flex-none px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition"
              >
                Accept all
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
