import { memo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { usePlan } from '../context/PlanContext'
import useNavCountdown from '../hooks/useNavCountdown'

const links = [
  { to: '/dashboard', label: '🏠 Dashboard' },
  { to: '/planner',   label: '📅 Weekly Plan' },
  { to: '/timer',     label: '⏱ Timer' },
  { to: '/analytics', label: '📊 Analytics' },
  { to: '/settings',  label: '⚙️ Settings' },
]

// These two components own the 1-second countdown, so only the small pill
// re-renders every tick instead of the whole navbar.
const DesktopCountdown = memo(function DesktopCountdown({ target, isInSession, hasMissed, activeSlot, nextSlot }) {
  const { display, secs } = useNavCountdown(target)
  const show = target != null && secs > 0

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, width: 0 }}
          animate={{ opacity: 1, scale: 1, width: 'auto' }}
          exit={{ opacity: 0, scale: 0.8, width: 0 }}
          className="overflow-hidden"
        >
          <Link to="/timer" title={isInSession ? `Session ends at ${activeSlot.endTime}` : `Next: ${nextSlot.subject} at ${nextSlot.startTime}`}>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
              isInSession
                ? 'bg-green-500 hover:bg-green-400 text-white animate-pulse'
                : hasMissed
                  ? 'bg-red-500 hover:bg-red-400 text-white'
                  : 'bg-indigo-500 dark:bg-indigo-700 hover:bg-indigo-400 dark:hover:bg-indigo-600 text-white'
            }`}>
              <span>{isInSession ? '🟢' : '⏰'}</span>
              <span>{display}</span>
              <span className="hidden sm:inline text-[10px] font-normal opacity-80 ml-0.5">
                {isInSession ? 'ends' : `→ ${nextSlot.subject}`}
              </span>
            </div>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
})

const MobileCountdown = memo(function MobileCountdown({ target, isInSession }) {
  const { display, secs } = useNavCountdown(target)
  if (target == null || secs <= 0) return null
  return (
    <Link to="/timer"
      className={`text-xs whitespace-nowrap px-3 py-1.5 rounded-lg font-mono font-bold flex items-center gap-1 ${
        isInSession ? 'bg-green-500 animate-pulse' : 'bg-indigo-500 dark:bg-indigo-700'
      }`}>
      {isInSession ? '🟢' : '⏰'} {display}
    </Link>
  )
})

export default function Navbar() {
  const { user, logout }          = useAuth()
  const { dark, toggle }          = useTheme()
  const { pathname }              = useLocation()
  const { activeSlot, nextSlot, missedSlots, countdownTarget } = usePlan()

  const isInSession = !!activeSlot
  const hasNext     = !!nextSlot && !isInSession
  const target      = isInSession || hasNext ? countdownTarget : null

  return (
    <nav
      className="bg-indigo-900 dark:bg-gray-900 text-white shadow-lg border-b border-indigo-800 dark:border-gray-800 transition-colors duration-200"
      role="navigation" aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link to="/dashboard" className="flex-shrink-0">
          <img
            src={dark ? '/dark-logo-bg.png' : '/light-logo-bg.png'}
            alt="Smart Study"
            decoding="async"
            className="h-9 w-auto rounded-xl object-contain"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex gap-1 flex-1 justify-center">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`text-sm px-3 py-1.5 rounded-lg transition ${pathname === l.to
                ? 'bg-white text-indigo-700 dark:bg-indigo-600 dark:text-white font-semibold'
                : 'hover:bg-indigo-600 dark:hover:bg-gray-700'}`}>
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">

          {/* ── Live Session Countdown ── */}
          <DesktopCountdown
            target={target}
            isInSession={isInSession}
            hasMissed={missedSlots.length > 0}
            activeSlot={activeSlot}
            nextSlot={nextSlot}
          />

          {/* Missed badge */}
          <AnimatePresence>
            {missedSlots.length > 0 && (
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
              >
                <Link to="/timer" title={`${missedSlots.length} missed session${missedSlots.length > 1 ? 's' : ''} today`}>
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold">
                    {missedSlots.length}
                  </span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Theme toggle */}
          <button onClick={toggle}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-indigo-600 dark:bg-gray-700 hover:bg-indigo-500 dark:hover:bg-gray-600 transition text-lg"
            title={dark ? 'Switch to Light' : 'Switch to Dark'}
            aria-label={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            {dark ? '☀️' : '🌙'}
          </button>

          <span className="text-sm hidden sm:block opacity-80">👤 {user?.name?.split(' ')[0]}</span>

          <button onClick={logout}
            className="text-xs bg-indigo-500 dark:bg-gray-700 hover:bg-indigo-400 dark:hover:bg-gray-600 px-3 py-1.5 rounded-lg transition"
            aria-label="Logout">
            Logout
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex overflow-x-auto gap-1 px-3 pb-2">
        {links.map(l => (
          <Link key={l.to} to={l.to}
            className={`text-xs whitespace-nowrap px-3 py-1.5 rounded-lg transition ${pathname === l.to
              ? 'bg-white text-indigo-700 dark:bg-indigo-600 dark:text-white font-semibold'
              : 'hover:bg-indigo-600 dark:hover:bg-gray-700'}`}>
            {l.label}
          </Link>
        ))}
        {/* Mobile countdown strip */}
        <MobileCountdown target={target} isInSession={isInSession} />
      </div>
    </nav>
  )
}
