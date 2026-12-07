import { useState, useRef, useMemo, memo } from 'react'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import useStudyTimer from '../hooks/useStudyTimer'
import { saveSession } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { usePlan } from '../context/PlanContext'
import SubjectBadge from '../components/SubjectBadge'
import SEO from '../components/SEO'

function fireConfetti() {
  const count = 220
  const defaults = { origin: { y: 0.7 }, zIndex: 9999 }
  const fire = (r, opts) => confetti({ ...defaults, ...opts, particleCount: Math.floor(count * r) })
  fire(0.25, { spread: 26, startVelocity: 55, colors: ['#6366f1','#8b5cf6'] })
  fire(0.2,  { spread: 60,  colors: ['#10b981','#34d399'] })
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ['#f59e0b','#fbbf24'] })
  fire(0.1,  { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 })
  fire(0.1,  { spread: 120, startVelocity: 45, colors: ['#ef4444','#f87171'] })
}

const DEFAULT_SUBJECTS = ['Math', 'Physics', 'Biology', 'English', 'Hindi', 'Urdu']
const EXTRA_INFO = { status: 'extra', plannedMin: 0, startTime: null, endTime: null }

const modeGradient = {
  idle:     'from-indigo-500 to-purple-600',
  studying: 'from-green-500 to-emerald-600',
  break:    'from-orange-400 to-amber-500',
  paused:   'from-gray-400 to-gray-500',
}
const modeLabel = { idle: 'Ready to Study', studying: '▶ Studying', break: '☕ Break Time', paused: '⏸ Paused' }
const inputCls  = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"

// Badge styling per status
const statusBadge = {
  active:    { pill: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400', label: '🟢 Now' },
  upcoming:  { pill: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',    label: '⏰ Soon' },
  missed:    { pill: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',        label: '❌ Missed' },
  completed: { pill: 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500',       label: '✅ Done' },
  extra:     { pill: '', label: '' },
}

// Group today's slots by subject once, instead of re-filtering per subject on every render
function buildSubjectInfo(todaySlots) {
  const bySubject = new Map()
  for (const s of todaySlots) {
    if (!bySubject.has(s.subject)) bySubject.set(s.subject, [])
    bySubject.get(s.subject).push(s)
  }
  const info = new Map()
  for (const [name, slots] of bySubject) {
    const isMissed    = slots.every(s => s.status === 'missed')
    const isCompleted = slots.every(s => s.status === 'completed')
    const isActive    = slots.some(s => s.status === 'active')
    const isUpcoming  = slots.some(s => s.status === 'upcoming')
    const plannedMin  = slots.reduce((a, s) => a + s.duration, 0)
    const status      = isCompleted ? 'completed' : isMissed ? 'missed' : isActive ? 'active' : isUpcoming ? 'upcoming' : 'extra'
    info.set(name, { status, plannedMin, startTime: slots[0].startTime, endTime: slots[slots.length - 1].endTime })
  }
  return info
}

// Memoized so it doesn't re-render on every 1-second timer tick
const SubjectPicker = memo(function SubjectPicker({ names, infoMap, subject, hasStarted, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      {names.map(name => {
        const inf     = infoMap.get(name) || EXTRA_INFO
        const isMiss  = inf.status === 'missed'
        const isDone  = inf.status === 'completed'
        const isNow   = inf.status === 'active'
        const badge   = statusBadge[inf.status]
        const disabled = hasStarted || isMiss

        return (
          <motion.button key={name}
            whileHover={!disabled ? { scale: 1.05 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
            onClick={() => !disabled && onSelect(name)}
            disabled={disabled}
            title={isMiss ? `Missed: ${inf.startTime}–${inf.endTime} has passed` : undefined}
            className={`relative px-4 py-1.5 rounded-full text-sm font-semibold border transition ${
              subject === name
                ? 'bg-indigo-600 text-white border-indigo-600'
                : isMiss
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-400 dark:text-red-500 border-red-200 dark:border-red-800 cursor-not-allowed opacity-60'
                  : isDone
                    ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-600 cursor-default opacity-70'
                    : isNow
                      ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700 hover:border-green-500'
                      : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-indigo-400'
            } disabled:cursor-not-allowed`}
          >
            {name}
            {badge.label && inf.status !== 'extra' && (
              <span className={`ml-1.5 text-[9px] px-1.5 py-0.5 rounded-full font-bold ${badge.pill}`}>
                {badge.label}
              </span>
            )}
            {isMiss && (
              <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-red-500 rounded-full border border-white dark:border-gray-800" />
            )}
          </motion.button>
        )
      })}
    </div>
  )
})

export default function Timer() {
  const { user }    = useAuth()
  const { todaySlots, missedSubjects, activeSlot, refresh } = usePlan()

  const [subject, setSubject]   = useState('')
  const [score,   setScore]     = useState('')
  const [notes,   setNotes]     = useState('')
  const [saving,  setSaving]    = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const audioRef = useRef(null)
  const timer    = useStudyTimer()

  // Today's plan subjects first, then any profile subjects not in the plan.
  // Recomputed only when the plan or profile changes, not every timer tick.
  const userSubjectsList = user?.subjects
  const { infoMap, planSubjectNames, allSubjectNames } = useMemo(() => {
    const userSubjects = userSubjectsList?.length > 0 ? userSubjectsList.map(s => s.name) : DEFAULT_SUBJECTS
    const planNames    = [...new Set(todaySlots.map(s => s.subject))]
    const planSet      = new Set(planNames)
    return {
      infoMap:          buildSubjectInfo(todaySlots),
      planSubjectNames: planNames,
      allSubjectNames:  [...planNames, ...userSubjects.filter(n => !planSet.has(n))],
    }
  }, [todaySlots, userSubjectsList])

  const isStopped  = timer.mode === 'idle' || timer.mode === 'paused'
  const isActive   = timer.mode === 'studying'
  const isBreak    = timer.mode === 'break'
  const isPaused   = timer.mode === 'paused'
  const hasStarted = timer.elapsed > 0 || timer.breakSecs > 0

  const info       = infoMap.get(subject) || EXTRA_INFO
  const plannedMin = info.plannedMin
  const meetsPlanned = plannedMin === 0 || timer.studyMin >= plannedMin

  const playCompletionMusic = () => {
    if (audioRef.current) { audioRef.current.currentTime = 0; audioRef.current.play().catch(() => {}) }
  }

  const handleSave = async () => {
    if (!subject) return toast.error('Select a subject first')
    if (!isStopped) return toast.error('Stop the timer first before saving')
    if (timer.studyMin < 1) return toast.error('Study for at least 1 minute')
    if (!meetsPlanned) return toast.error(`Need ${plannedMin - timer.studyMin} more min to meet plan for ${subject}`)
    setSaving(true)
    try {
      await saveSession({
        subject,
        plannedMinutes: plannedMin,
        actualMinutes:  timer.studyMin,
        breakMinutes:   timer.breakMin,
        score: score ? Number(score) : null,
        notes,
        completed: true,
      })
      fireConfetti()
      playCompletionMusic()
      setShowCelebration(true)
      setTimeout(() => setShowCelebration(false), 4000)
      toast.success('🎉 Session saved! Great work!')
      timer.reset(); setScore(''); setNotes('')
      refresh() // update plan context so status refreshes
    } catch { toast.error('Failed to save session') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
      <SEO
        title="Study Timer"
        description="Track study sessions with Pomodoro timer. Subjects are automatically marked missed if their planned time has passed."
        keywords="study timer, Pomodoro, missed session, Bihar Board study"
      />
      <audio ref={audioRef} preload="auto">
        <source src="https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3" type="audio/mpeg" />
      </audio>

      {/* Celebration overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-10 text-center border border-indigo-100 dark:border-indigo-800">
              <motion.div animate={{ rotate: [0,-10,10,-10,10,0], scale: [1,1.3,1] }} transition={{ duration: 0.6 }} className="text-6xl mb-3">🎉</motion.div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Session Complete!</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Amazing work, keep it up! 🚀</p>
              <div className="text-4xl mt-3">🎵</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-gray-800 dark:text-white text-center">⏱ Study Timer</motion.h1>

      {/* Active session hint */}
      <AnimatePresence>
        {activeSlot && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-green-700 dark:text-green-400">🟢 Active Session Now</p>
              <p className="text-xs text-green-600 dark:text-green-500">{activeSlot.subject} · {activeSlot.startTime} – {activeSlot.endTime}</p>
            </div>
            <motion.button whileTap={{ scale: 0.95 }}
              onClick={() => { if (!hasStarted) setSubject(activeSlot.subject) }}
              className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-semibold transition">
              Start This
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Missed sessions warning */}
      <AnimatePresence>
        {missedSubjects.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
            <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">⚠️ Missed Sessions Today</p>
            <div className="flex flex-wrap gap-1.5">
              {missedSubjects.map(s => (
                <span key={s} className="text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                  {s}
                </span>
              ))}
            </div>
            <p className="text-xs text-red-500 dark:text-red-500 mt-1.5">These subjects' scheduled time has passed. You can still study them but they won't count as on-time.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subject picker */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 transition-colors">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Subject</label>
        {planSubjectNames.length > 0 && (
          <p className="text-xs text-indigo-500 dark:text-indigo-400 mb-2">Subjects from today's plan shown first</p>
        )}
        <SubjectPicker
          names={allSubjectNames}
          infoMap={infoMap}
          subject={subject}
          hasStarted={hasStarted}
          onSelect={setSubject}
        />

        {/* Selected subject info */}
        {subject && info.plannedMin > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mt-3 text-xs text-gray-500 dark:text-gray-400 flex flex-wrap gap-3">
            <span>📋 Plan: <strong>{info.plannedMin} min</strong></span>
            {info.startTime && <span>🕐 {info.startTime} – {info.endTime}</span>}
            {timer.studyMin > 0 && (
              <span className={meetsPlanned ? 'text-green-500' : 'text-orange-500'}>
                ✏️ Done: {timer.studyMin} min {meetsPlanned ? '✅' : `(need ${plannedMin - timer.studyMin} more)`}
              </span>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Timer display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 180 }}
        className={`bg-gradient-to-br ${modeGradient[timer.mode]} rounded-3xl p-8 text-white text-center shadow-lg transition-all duration-500`}
      >
        <div className="text-xs font-semibold uppercase tracking-widest mb-2 opacity-80">{modeLabel[timer.mode]}</div>
        {subject && <div className="mb-2"><SubjectBadge subject={subject} /></div>}
        <motion.div key={timer.mode} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="text-7xl font-mono font-bold mb-1">
          {isBreak ? timer.breakDisplay : timer.display}
        </motion.div>
        {isBreak && <div className="text-sm opacity-80 mt-1">Study banked: {timer.display}</div>}
        {plannedMin > 0 && !isBreak && <div className="text-xs opacity-70 mt-1">Goal: {plannedMin} min</div>}

        <div className="flex justify-center gap-3 mt-6 flex-wrap">
          {timer.mode === 'idle' && (
            <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
              onClick={timer.start} disabled={!subject}
              className="bg-white text-indigo-600 font-bold px-8 py-2.5 rounded-full disabled:opacity-40 shadow transition">▶ Start</motion.button>
          )}
          {isActive && (
            <>
              <motion.button whileTap={{ scale: 0.95 }} onClick={timer.pause}
                className="bg-white/20 hover:bg-white/30 px-6 py-2.5 rounded-full font-semibold transition">⏸ Pause</motion.button>
              <motion.button whileTap={{ scale: 0.95 }} onClick={timer.startBreak}
                className="bg-white/20 hover:bg-white/30 px-6 py-2.5 rounded-full font-semibold transition">☕ Break</motion.button>
              <motion.button whileTap={{ scale: 0.95 }} onClick={timer.pause}
                className="bg-white/20 hover:bg-white/30 px-6 py-2.5 rounded-full font-semibold transition">⏹ Stop</motion.button>
            </>
          )}
          {isPaused && (
            <>
              <motion.button whileTap={{ scale: 0.95 }} onClick={timer.resume}
                className="bg-white/20 hover:bg-white/30 px-6 py-2.5 rounded-full font-semibold transition">▶ Resume</motion.button>
              <motion.button whileTap={{ scale: 0.95 }} onClick={timer.reset}
                className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-full font-semibold transition">✕ Reset</motion.button>
            </>
          )}
          {isBreak && (
            <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} onClick={timer.endBreak}
              className="bg-white text-orange-600 font-bold px-8 py-2.5 rounded-full shadow transition">▶ Resume Study</motion.button>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="grid grid-cols-3 gap-3">
        {[
          { label: 'Study Time',   value: timer.display,      icon: '📖' },
          { label: 'Break Time',   value: timer.breakDisplay, icon: '☕' },
          { label: 'Breaks Taken', value: timer.breakCount,   icon: '🔢' },
        ].map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.07 }}
            className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-3 text-center shadow-sm transition-colors">
            <div className="text-xl">{s.icon}</div>
            <div className="font-bold text-gray-800 dark:text-white text-lg">{s.value}</div>
            <div className="text-xs text-gray-400 dark:text-gray-500">{s.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Save panel — only when stopped */}
      <AnimatePresence>
        {hasStarted && isStopped && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24 }} transition={{ type: 'spring', stiffness: 200 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 space-y-4 transition-colors"
          >
            <h2 className="font-semibold text-gray-700 dark:text-gray-300">💾 Save Session</h2>

            {plannedMin > 0 && (
              <div className={`rounded-xl px-4 py-3 text-sm ${meetsPlanned
                ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                : 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'}`}>
                {meetsPlanned
                  ? `✅ You completed your ${plannedMin} min plan for ${subject}!`
                  : `⚠️ Need ${plannedMin - timer.studyMin} more min to complete the plan for ${subject}.`}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Self Assessment (0–100)</label>
              <input type="number" min="0" max="100" value={score} onChange={e => setScore(e.target.value)}
                placeholder="How well did you understand? (optional)" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes (optional)</label>
              <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="What did you study? Any difficulties?" className={`${inputCls} resize-none`} />
            </div>
            <div className="flex gap-3">
              <motion.button whileTap={{ scale: 0.97 }} onClick={timer.reset}
                className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                Discard
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={handleSave} disabled={saving || !meetsPlanned}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2 rounded-lg text-sm font-semibold transition">
                {saving ? 'Saving...' : '💾 Save Session'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hasStarted && !isStopped && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center text-xs text-gray-400 dark:text-gray-500">
            ⏹ Stop or Pause the timer to save your session
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
