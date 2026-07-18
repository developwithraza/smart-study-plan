import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { register } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import SEO from '../components/SEO'

// Bihar Board subjects per class
const BIHAR_BOARD_SUBJECTS = {
  '10': [
    { name: 'Mathematics',       priority: 'High'   },
    { name: 'Science',           priority: 'High'   },
    { name: 'Social Science',    priority: 'Medium' },
    { name: 'Hindi',             priority: 'Medium' },
    { name: 'English',           priority: 'Medium' },
    { name: 'Sanskrit/Urdu',     priority: 'Low'    },
  ],
  '11': [
    { name: 'Physics',           priority: 'High'   },
    { name: 'Chemistry',         priority: 'High'   },
    { name: 'Mathematics',       priority: 'High'   },
    { name: 'Biology',           priority: 'Medium' },
    { name: 'English',           priority: 'Medium' },
    { name: 'Hindi',             priority: 'Low'    },
  ],
  '12': [
    { name: 'Physics',           priority: 'High'   },
    { name: 'Chemistry',         priority: 'High'   },
    { name: 'Mathematics',       priority: 'High'   },
    { name: 'Biology',           priority: 'Medium' },
    { name: 'English',           priority: 'Medium' },
    { name: 'Hindi',             priority: 'Low'    },
  ],
}

const PRIORITIES   = ['High', 'Medium', 'Low']
const priorityColor = {
  High:   { bg: 'bg-red-500',    light: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' },
  Medium: { bg: 'bg-yellow-500', light: 'bg-yellow-50 text-yellow-600 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800' },
  Low:    { bg: 'bg-green-500',  light: 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' },
}

const HOURS_OPTIONS = Array.from({ length: 13 }, (_, i) => {
  const h = String(i + 6).padStart(2, '0')
  return `${h}:00`
}) // 06:00 to 18:00

export default function Register() {
  const [step, setStep]     = useState(1)
  const [loading, setLoad]  = useState(false)
  const { storeLogin }      = useAuth()
  const { dark }            = useTheme()
  const navigate            = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    targetDate: '',
  })

  const [selectedClass, setClass]   = useState('')
  const [subjects, setSubjects]     = useState([])
  const [studyStartTime, setStart]  = useState('08:00')
  const [studyEndTime,   setEnd]    = useState('14:00')

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  // When class is chosen, load its subjects (all selected by default)
  const chooseClass = (cls) => {
    setClass(cls)
    setSubjects(BIHAR_BOARD_SUBJECTS[cls].map(s => ({ ...s, selected: true })))
  }

  const toggleSubject = (name) =>
    setSubjects(prev => prev.map(s => s.name === name ? { ...s, selected: !s.selected } : s))

  const setPriority = (name, priority) =>
    setSubjects(prev => prev.map(s => s.name === name ? { ...s, priority } : s))

  // Compute daily minutes per subject based on available window & priority
  const startMins  = parseInt(studyStartTime) * 60 + parseInt(studyStartTime.split(':')[1])
  const endMins    = parseInt(studyEndTime)   * 60 + parseInt(studyEndTime.split(':')[1])
  const windowMins = Math.max(60, endMins - startMins)
  const selected   = subjects.filter(s => s.selected)
  const breakBuf   = Math.max(0, selected.length - 1) * 10
  const netMins    = Math.max(60, windowMins - breakBuf)
  const weights    = { High: 3, Medium: 2, Low: 1 }
  const totalW     = selected.reduce((s, sub) => s + (weights[sub.priority] || 2), 0)
  const withMins   = selected.map(sub => ({
    ...sub,
    dailyMinutes: Math.floor((weights[sub.priority] || 2) / totalW * netMins)
  }))

  const studyHoursPerDay = +(windowMins / 60).toFixed(1)

  const canStep2 = form.name && form.email && form.password
  const canStep3 = selectedClass && selected.length > 0
  const canSubmit = selected.length > 0 && studyStartTime < studyEndTime

  const submit = async () => {
    if (!canSubmit) return toast.error('Please check your study time range and subjects')
    setLoad(true)
    try {
      const payload = {
        ...form,
        class:            selectedClass,
        studyHoursPerDay: studyHoursPerDay,
        studyStartTime,
        studyEndTime,
        targetExam:       `Bihar Board Class ${selectedClass}`,
        subjects:         withMins.map(({ name, priority, dailyMinutes }) => ({ name, priority, dailyMinutes })),
      }
      const { data } = await register(payload)
      storeLogin(data.token, data.user)
      toast.success("Account created! Let's generate your plan.")
      navigate('/planner')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoad(false) }
  }

  const inputCls = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
  const labelCls = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-950 dark:to-gray-900 px-4 py-10 transition-colors duration-200">
      <SEO
        title="Register – Create Study Profile"
        description="Create your free Bihar Board study profile. Select Class 10, 11 or 12, choose subjects, set priorities and your daily study time to get a personalized plan."
        keywords="register, create study profile, Bihar Board student, Class 10 11 12 study plan, free study planner"
      />
      <motion.div
        initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 w-full max-w-lg border border-gray-100 dark:border-gray-700"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <img
            src={dark ? '/dark-logo-bg.png' : '/light-logo-bg.png'}
            alt="Smart Study"
            className="h-12 w-auto rounded-xl object-contain mx-auto mb-1"
          />
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Bihar Board Study Planner</p>
          {/* Step dots */}
          <div className="flex justify-center gap-2 mt-3">
            {[1,2,3].map(s => (
              <motion.div key={s}
                animate={{ backgroundColor: step >= s ? '#4f46e5' : '#e5e7eb', width: step === s ? 32 : 12 }}
                className="h-2 rounded-full transition-all"
              />
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Step {step} of 3</p>
        </div>

        <AnimatePresence mode="wait">
          {/* ── STEP 1: Basic Info ── */}
          {step === 1 && (
            <motion.div key="s1"
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="space-y-4"
            >
              <h2 className="font-semibold text-gray-700 dark:text-gray-300">👤 Basic Info</h2>
              {[['name','Full Name','text'],['email','Email','email'],['password','Password','password']].map(([n,l,t]) => (
                <div key={n}>
                  <label className={labelCls}>{l}</label>
                  <input name={n} type={t} value={form[n]} onChange={handle} required className={inputCls}
                    placeholder={t === 'email' ? 'you@example.com' : ''} />
                </div>
              ))}
              <div>
                <label className={labelCls}>Exam Target Date (optional)</label>
                <input name="targetDate" type="date" value={form.targetDate} onChange={handle} className={inputCls} />
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => { if (!canStep2) return toast.error('Fill all required fields'); setStep(2) }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition"
              >Continue →</motion.button>
            </motion.div>
          )}

          {/* ── STEP 2: Class + Subjects ── */}
          {step === 2 && (
            <motion.div key="s2"
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="space-y-5"
            >
              <h2 className="font-semibold text-gray-700 dark:text-gray-300">🎓 Select Your Class</h2>

              {/* Class selector */}
              <div className="grid grid-cols-3 gap-3">
                {['10','11','12'].map(cls => (
                  <motion.button key={cls} type="button"
                    whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    onClick={() => chooseClass(cls)}
                    className={`py-4 rounded-xl font-bold text-lg border-2 transition ${
                      selectedClass === cls
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg'
                        : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                    }`}
                  >
                    Class {cls}
                    {selectedClass === cls && <div className="text-xs font-normal opacity-80 mt-1">Bihar Board</div>}
                  </motion.button>
                ))}
              </div>

              {/* Subject list */}
              <AnimatePresence>
                {selectedClass && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      📖 Subjects for Class {selectedClass} Bihar Board
                    </p>
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {subjects.map((sub, i) => (
                        <motion.div key={sub.name}
                          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className={`flex items-center justify-between rounded-xl px-4 py-2.5 border transition ${
                            sub.selected
                              ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800'
                              : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-60'
                          }`}
                        >
                          <label className="flex items-center gap-3 cursor-pointer flex-1">
                            <input type="checkbox" checked={sub.selected} onChange={() => toggleSubject(sub.name)}
                              className="w-4 h-4 accent-indigo-600" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{sub.name}</span>
                          </label>
                          {sub.selected && (
                            <div className="flex gap-1.5">
                              {PRIORITIES.map(p => (
                                <button key={p} type="button" onClick={() => setPriority(sub.name, p)}
                                  className={`text-xs px-2.5 py-1 rounded-full font-semibold border transition ${
                                    sub.priority === p
                                      ? `${priorityColor[p].bg} text-white border-transparent`
                                      : 'bg-white dark:bg-gray-600 text-gray-400 dark:text-gray-300 border-gray-300 dark:border-gray-500 hover:border-indigo-400'
                                  }`}>{p}</button>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {selected.length} subject{selected.length !== 1 ? 's' : ''} selected · High = more study time
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-3">
                <motion.button whileTap={{ scale: 0.97 }} type="button" onClick={() => setStep(1)}
                  className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-semibold py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >← Back</motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button"
                  onClick={() => { if (!canStep3) return toast.error('Select class and at least one subject'); setStep(3) }}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition"
                >Continue →</motion.button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 3: Study Time ── */}
          {step === 3 && (
            <motion.div key="s3"
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="space-y-5"
            >
              <h2 className="font-semibold text-gray-700 dark:text-gray-300">⏰ Set Your Study Hours</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Study Start Time</label>
                  <select value={studyStartTime} onChange={e => setStart(e.target.value)} className={inputCls}>
                    {HOURS_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Study End Time</label>
                  <select value={studyEndTime} onChange={e => setEnd(e.target.value)} className={inputCls}>
                    {HOURS_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {studyStartTime >= studyEndTime && (
                <p className="text-xs text-red-500">⚠️ End time must be after start time</p>
              )}

              {/* Daily plan preview */}
              {studyStartTime < studyEndTime && withMins.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 border border-indigo-100 dark:border-indigo-800"
                >
                  <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-400 mb-2">
                    📋 Daily Plan Preview ({studyStartTime} – {studyEndTime} · {windowMins} min)
                  </p>
                  <div className="space-y-1.5">
                    {withMins.map(sub => (
                      <div key={sub.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${priorityColor[sub.priority].bg}`} />
                          <span className="text-gray-700 dark:text-gray-300 font-medium">{sub.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full border text-xs ${priorityColor[sub.priority].light}`}>
                            {sub.priority}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400 font-mono">
                            {sub.dailyMinutes} min/day
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-indigo-500 dark:text-indigo-400 mt-2">
                    Every subject studied every day · {studyHoursPerDay}h total
                  </p>
                </motion.div>
              )}

              <div className="flex gap-3">
                <motion.button whileTap={{ scale: 0.97 }} type="button" onClick={() => setStep(2)}
                  className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-semibold py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >← Back</motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button"
                  onClick={submit} disabled={loading || !canSubmit}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition"
                >{loading ? 'Creating...' : '🚀 Create Profile'}</motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-5">
          Already registered?{' '}
          <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Login</Link>
        </p>
      </motion.div>
    </div>
  )
}
