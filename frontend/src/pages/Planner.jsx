import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { generatePlan, toggleSlot } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { usePlan } from '../context/PlanContext'
import SubjectBadge from '../components/SubjectBadge'
import SEO from '../components/SEO'

const DAYS    = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
const WEEKEND = ['Saturday','Sunday']
const PRIORITIES = ['High', 'Medium', 'Low']

export default function Planner() {
  const { user } = useAuth()
  // Shared with Navbar/Dashboard/Timer: no duplicate fetch, and edits here update them too
  const { plan, setPlan, loading } = usePlan()
  const [genLoad, setGenLoad]   = useState(false)
  const [showModal, setModal]   = useState(false)
  const [activeDay, setDay]     = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1])

  // subject selection state for modal
  const allSubjects = user?.subjects?.length > 0 ? user.subjects : [
    { name: 'Math', priority: 'High' }, { name: 'Physics', priority: 'High' },
    { name: 'Biology', priority: 'Medium' }, { name: 'English', priority: 'Medium' },
    { name: 'Hindi', priority: 'Low' }, { name: 'Urdu', priority: 'Low' },
  ]
  const [selected, setSelected] = useState(() => allSubjects.map(s => s.name))
  const [hours, setHours]       = useState(user?.studyHoursPerDay || 6)

  // Per-day slot lists + done counts, computed in one pass when the plan changes
  const byDay = useMemo(() => {
    const map = Object.fromEntries(DAYS.map(d => [d, { all: [], study: [], done: 0, minutes: 0 }]))
    for (const s of plan?.slots || []) {
      const d = map[s.day]
      if (!d) continue
      d.all.push(s)
      if (!s.isBreak) {
        d.study.push(s)
        d.minutes += s.duration
        if (s.completed) d.done++
      }
    }
    return map
  }, [plan])

  const handleToggle = async (slotId) => {
    if (!plan) return
    const slot = plan.slots.find(s => s._id === slotId)
    // If trying to mark complete, backend will check for session
    try {
      const { data } = await toggleSlot(plan._id, slotId, !slot.completed)
      setPlan(data)
      if (!slot.completed) toast.success(`${slot.subject} marked complete! ✅`)
    } catch (err) {
      const msg = err.response?.data?.message
      if (err.response?.status === 403 && err.response?.data?.requiresSession) {
        toast.error(msg || 'Complete your session on the Timer page first!', { duration: 5000, icon: '⏱' })
      } else {
        toast.error(msg || 'Failed to update slot')
      }
    }
  }

  const handleGenerate = async () => {
    if (selected.length === 0) return toast.error('Select at least one subject')
    setGenLoad(true)
    setModal(false)
    try {
      const subjects = allSubjects
        .filter(s => selected.includes(s.name))
        .map(s => ({ name: s.name, priority: s.priority }))
      const { data } = await generatePlan({ subjects, studyHoursPerDay: hours })
      setPlan(data)
      toast.success('New plan generated!')
    } catch { toast.error('Failed to generate plan') }
    finally { setGenLoad(false) }
  }

  const toggleSubject = (name) =>
    setSelected(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name])

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  )

  const daySlots   = byDay[activeDay].all
  const studySlots = byDay[activeDay].study
  const completed  = byDay[activeDay].done

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO
        title="Weekly Study Plan"
        description="View and manage your personalized weekly study plan for Bihar Board exams. Mark slots complete and track daily progress subject-wise."
        keywords="weekly study plan, Bihar Board timetable, daily study schedule, subject wise plan"
      />
      {/* Subject Selection Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md"
            >
              <h2 className="font-bold text-lg text-gray-800 dark:text-white mb-4">🎯 Generate Study Plan</h2>

              {/* Study hours */}
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Daily Study Hours</p>
              <div className="flex gap-2 mb-5">
                {[4, 5, 6, 7, 8, 10].map(h => (
                  <button key={h} onClick={() => setHours(h)}
                    className={`flex-1 py-2 rounded-xl font-bold text-sm border transition ${
                      hours === h ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-indigo-400'
                    }`}>{h}h</button>
                ))}
              </div>

              {/* Subject picker */}
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Subjects</p>
              <div className="space-y-2 mb-5 max-h-60 overflow-y-auto">
                {allSubjects.map(sub => (
                  <label key={sub.name}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 rounded-xl px-4 py-2.5 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={selected.includes(sub.name)} onChange={() => toggleSubject(sub.name)}
                        className="w-4 h-4 accent-indigo-600" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{sub.name}</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      sub.priority === 'High' ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
                        : sub.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-400'
                        : 'bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400'
                    }`}>{sub.priority}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setModal(false)}
                  className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  Cancel
                </button>
                <button onClick={handleGenerate} disabled={selected.length === 0}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold transition">
                  🔄 Generate ({selected.length} subjects)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6 flex-wrap gap-3"
      >
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📅 Weekly Study Plan</h1>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={() => setModal(true)} disabled={genLoad}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
        >{genLoad ? 'Generating...' : '🔄 Regenerate Plan'}</motion.button>
      </motion.div>

      {!plan ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 text-gray-400 dark:text-gray-500">
          <p className="text-5xl mb-4">📭</p>
          <p className="mb-3">No active plan yet.</p>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            onClick={() => setModal(true)}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition"
          >Generate My Plan</motion.button>
        </motion.div>
      ) : (
        <>
          {/* Day tabs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex gap-2 overflow-x-auto pb-2 mb-6"
          >
            {DAYS.map((day, i) => {
              const slots = byDay[day].study
              const done  = byDay[day].done
              const isWknd = WEEKEND.includes(day)
              return (
                <motion.button key={day}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setDay(day)}
                  className={`flex-shrink-0 flex flex-col items-center px-4 py-2.5 rounded-xl text-sm font-medium transition border ${
                    activeDay === day
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : isWknd
                        ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800 hover:border-orange-400'
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-indigo-300'
                  }`}
                >
                  <span>{day.slice(0,3)}</span>
                  {isWknd && <span className="text-[10px] opacity-75">Weekend</span>}
                  <span className="text-[10px] opacity-70">{done}/{slots.length}</span>
                </motion.button>
              )
            })}
          </motion.div>

          {/* Day card */}
          <AnimatePresence mode="wait">
            <motion.div key={activeDay}
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden transition-colors"
            >
              <div className={`px-5 py-4 flex justify-between items-center ${WEEKEND.includes(activeDay) ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-indigo-50 dark:bg-indigo-900/20'}`}>
                <div>
                  <h2 className="font-bold text-gray-800 dark:text-white">{activeDay} {WEEKEND.includes(activeDay) ? '🏖️ Weekend Boost' : ''}</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {completed}/{studySlots.length} slots · {byDay[activeDay].minutes} min
                  </p>
                </div>
                <div className="w-16 h-16 relative flex-shrink-0">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                    <motion.circle cx="18" cy="18" r="15" fill="none" stroke="#6366f1" strokeWidth="3"
                      initial={{ strokeDasharray: '0 94' }}
                      animate={{ strokeDasharray: `${studySlots.length > 0 ? (completed / studySlots.length) * 94 : 0} 94` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-400">
                    {studySlots.length > 0 ? Math.round(completed/studySlots.length*100) : 0}%
                  </span>
                </div>
              </div>

              <div className="divide-y divide-gray-50 dark:divide-gray-700">
                {daySlots.map((slot, i) => (
                  <motion.div key={slot._id}
                    initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    className={`flex items-center gap-4 px-5 py-3 transition-colors ${
                      slot.isBreak ? 'bg-gray-50 dark:bg-gray-750 opacity-60'
                      : slot.completed ? 'bg-green-50 dark:bg-green-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {!slot.isBreak
                      ? <input type="checkbox" checked={slot.completed} onChange={() => handleToggle(slot._id)}
                          className="w-4 h-4 accent-indigo-600 cursor-pointer" />
                      : <span className="text-lg">☕</span>
                    }
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <SubjectBadge subject={slot.subject} />
                        {slot.isBreak && <span className="text-xs text-gray-400 dark:text-gray-500">Break</span>}
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{slot.startTime} – {slot.endTime}</p>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">{slot.duration}min</span>
                    <AnimatePresence>
                      {slot.completed && !slot.isBreak && (
                        <motion.span
                          initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                          className="text-green-500 text-sm"
                        >✓</motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  )
}
