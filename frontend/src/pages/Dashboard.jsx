import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { usePlan } from '../context/PlanContext'
import { generatePlan, getAnalytics } from '../api/api'
import SubjectBadge from '../components/SubjectBadge'
import SEO from '../components/SEO'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: 'easeOut' }
})

const statusStyle = {
  completed: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  active:    'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
  missed:    'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
  upcoming:  'bg-gray-50 dark:bg-gray-700 border-gray-100 dark:border-gray-600',
}
const statusDot = {
  completed: 'bg-green-500',
  active:    'bg-blue-500 animate-pulse',
  missed:    'bg-red-500',
  upcoming:  'bg-gray-300 dark:bg-gray-500',
}
const statusLabel = {
  active:   { text: 'Now', cls: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' },
  missed:   { text: 'Missed', cls: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400' },
  completed:{ text: 'Done', cls: 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400' },
  upcoming: { text: '', cls: '' },
}

export default function Dashboard() {
  const { user }   = useAuth()
  const { plan, setPlan, todaySlots, missedSlots, activeSlot } = usePlan()
  const [analytics, setAna]  = useState(null)
  const [genLoading, setGen] = useState(false)

  useEffect(() => {
    getAnalytics().then(({ data }) => setAna(data)).catch(() => {})
  }, [])

  const handleGenerate = async () => {
    setGen(true)
    try {
      const { data } = await generatePlan(
        user?.subjects?.length > 0
          ? { subjects: user.subjects, studyHoursPerDay: user.studyHoursPerDay, studyStartTime: user.studyStartTime, studyEndTime: user.studyEndTime }
          : {}
      )
      setPlan(data)
      toast.success('Weekly plan generated!')
    } catch { toast.error('Failed to generate plan') }
    finally { setGen(false) }
  }

  const daysLeft       = user?.targetDate ? Math.max(0, Math.ceil((new Date(user.targetDate) - new Date()) / 86400000)) : null
  // Dashboard re-renders on every PlanContext tick; only recount when the plan itself changes
  const { completedSlots, totalSlots } = useMemo(() => {
    let done = 0, total = 0
    for (const s of plan?.slots || []) {
      if (s.isBreak) continue
      total++
      if (s.completed) done++
    }
    return { completedSlots: done, totalSlots: total }
  }, [plan])
  const progress       = totalSlots > 0 ? Math.round(completedSlots / totalSlots * 100) : 0
  const todayName      = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()]

  const stats = [
    { label: 'Days to Exam',      value: daysLeft ?? '—',              icon: '🎯', light: 'bg-red-50 text-red-700',    dark: 'dark:bg-red-900/30 dark:text-red-300' },
    { label: 'Total Study Hours', value: analytics?.totalHours ?? '—', icon: '⏰', light: 'bg-blue-50 text-blue-700',  dark: 'dark:bg-blue-900/30 dark:text-blue-300' },
    { label: 'Sessions Done',     value: analytics?.totalSessions ?? '—', icon: '✅', light: 'bg-green-50 text-green-700', dark: 'dark:bg-green-900/30 dark:text-green-300' },
    { label: 'Week Progress',     value: `${progress}%`,               icon: '📈', light: 'bg-purple-50 text-purple-700', dark: 'dark:bg-purple-900/30 dark:text-purple-300' },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <SEO
        title="Dashboard"
        description="Your Bihar Board study dashboard. View today's schedule, missed sessions, weekly progress and strong/weak subjects."
        keywords="study dashboard, Bihar Board progress, today study schedule, missed sessions"
      />

      {/* Header */}
      <motion.div {...fadeUp(0)} className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Good {getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Target: {user?.targetExam || 'Bihar Board'}</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={handleGenerate} disabled={genLoading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl transition">
          {genLoading ? 'Generating...' : '🔄 Generate New Plan'}
        </motion.button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 200 }}
            className={`${s.light} ${s.dark} rounded-xl p-4 transition-colors`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs font-medium opacity-80">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* ── Missed Sessions Alert ── */}
      <AnimatePresence>
        {missedSlots.length > 0 && (
          <motion.div {...fadeUp(0.15)}
            className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-red-700 dark:text-red-400">😟 Missed Sessions Today</h2>
              <Link to="/timer" className="text-xs text-red-600 dark:text-red-400 hover:underline font-semibold">Study now →</Link>
            </div>
            <div className="space-y-2">
              {missedSlots.map((slot, i) => (
                <motion.div key={slot._id}
                  initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-lg px-3 py-2 border border-red-100 dark:border-red-900">
                  <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                  <SubjectBadge subject={slot.subject} />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{slot.startTime} – {slot.endTime}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">{slot.duration}min</span>
                  <span className="text-xs font-semibold text-red-500 bg-red-100 dark:bg-red-900/40 dark:text-red-400 px-2 py-0.5 rounded-full">Missed</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active session alert */}
      <AnimatePresence>
        {activeSlot && (
          <motion.div {...fadeUp(0.2)}
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl px-5 py-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-blue-700 dark:text-blue-400">🟢 Active Session Right Now!</p>
              <p className="text-xs text-blue-600 dark:text-blue-500 mt-0.5">{activeSlot.subject} · {activeSlot.startTime} – {activeSlot.endTime}</p>
            </div>
            <Link to="/timer"
              className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-semibold transition">
              Open Timer →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar */}
      {plan && (
        <motion.div {...fadeUp(0.3)} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 transition-colors">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-gray-700 dark:text-gray-300">📅 Week Progress</h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">{completedSlots} / {totalSlots} slots</span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
              className="bg-indigo-500 h-3 rounded-full" />
          </div>
          <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
            <span>{progress}% complete</span>
            <span>{plan.totalHours}h total planned</span>
          </div>
        </motion.div>
      )}

      {/* Today's schedule */}
      <motion.div {...fadeUp(0.4)} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 transition-colors">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-gray-700 dark:text-gray-300">📖 Today ({todayName})</h2>
          <Link to="/planner" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">View full plan →</Link>
        </div>

        {todaySlots.length === 0 ? (
          <div className="text-center py-6 text-gray-400 dark:text-gray-500">
            {plan ? '🎉 Free day!' : (
              <div>
                <p>No active plan yet.</p>
                <button onClick={handleGenerate} className="mt-2 text-indigo-600 dark:text-indigo-400 text-sm font-semibold hover:underline">
                  Generate your first plan →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {todaySlots.slice(0, 8).map((slot, i) => {
              const sl = statusLabel[slot.status]
              return (
                <motion.div key={slot._id}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.05 }}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${statusStyle[slot.status] || statusStyle.upcoming}`}>
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${statusDot[slot.status] || 'bg-gray-300'}`} />
                  <SubjectBadge subject={slot.subject} />
                  <span className="text-sm text-gray-600 dark:text-gray-300">{slot.startTime} – {slot.endTime}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">{slot.duration}min</span>
                  {sl?.text && (
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${sl.cls}`}>{sl.text}</span>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>

      {/* Strong & Weak */}
      {analytics && (
        <motion.div {...fadeUp(0.5)} className="grid md:grid-cols-2 gap-4">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-5 transition-colors">
            <h2 className="font-semibold text-green-700 dark:text-green-400 mb-3">💪 Strong Subjects</h2>
            {analytics.strong.length === 0
              ? <p className="text-sm text-gray-400 dark:text-gray-500">Keep studying to see strengths</p>
              : analytics.strong.map(s => (
                <div key={s.name} className="flex justify-between items-center py-1">
                  <SubjectBadge subject={s.name} />
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">{s.avgScore}% avg</span>
                </div>
              ))}
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-5 transition-colors">
            <h2 className="font-semibold text-red-700 dark:text-red-400 mb-3">⚠️ Needs Focus</h2>
            {analytics.weak.length === 0
              ? <p className="text-sm text-gray-400 dark:text-gray-500">No weak subjects identified yet</p>
              : analytics.weak.map(s => (
                <div key={s.name} className="flex justify-between items-center py-1">
                  <SubjectBadge subject={s.name} />
                  <span className="text-sm font-semibold text-red-500 dark:text-red-400">{s.avgScore}% avg</span>
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Morning'
  if (h < 17) return 'Afternoon'
  return 'Evening'
}
