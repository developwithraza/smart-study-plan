import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { register } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import SEO from '../components/SEO'
import boardsData from '../data/boards.json'

const PRIORITIES = ['High', 'Medium', 'Low']
const priorityColor = {
  High:   { bg: 'bg-red-500',    light: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' },
  Medium: { bg: 'bg-yellow-500', light: 'bg-yellow-50 text-yellow-600 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800' },
  Low:    { bg: 'bg-green-500',  light: 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' },
}

const HOURS_OPTIONS = Array.from({ length: 13 }, (_, i) => {
  const h = String(i + 6).padStart(2, '0')
  return `${h}:00`
})

// Default priority based on subject name
function defaultPriority(name) {
  const high = ['Mathematics','Physics','Chemistry','Biology','Science']
  const low  = ['Hindi','Sanskrit','Urdu','Computer','Computer Science','Computer Applications']
  if (high.some(s => name.includes(s))) return 'High'
  if (low.some(s => name.includes(s)))  return 'Low'
  return 'Medium'
}

export default function Register() {
  const [step, setStep]    = useState(1)
  const [loading, setLoad] = useState(false)
  const { storeLogin }     = useAuth()
  const { dark }           = useTheme()
  const navigate           = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '', targetDate: '' })

  // Selection state
  const [examType,       setExamType]       = useState('')   // 'board' | 'competitive'
  const [selectedBoard,  setSelectedBoard]  = useState(null) // board object
  const [selectedClass,  setSelectedClass]  = useState(null) // class object
  const [selectedStream, setSelectedStream] = useState(null) // stream object | null
  const [selectedExam,   setSelectedExam]   = useState(null) // competitive exam object
  const [subjects,       setSubjects]       = useState([])

  const [studyStartTime, setStart] = useState('08:00')
  const [studyEndTime,   setEnd]   = useState('14:00')

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  // ── Helpers to build subject list ──────────────────────────────────────────
  function buildSubjects(names) {
    return names.map(n => ({ name: n, priority: defaultPriority(n), selected: true }))
  }

  function pickBoard(board) {
    setSelectedBoard(board)
    setSelectedClass(null)
    setSelectedStream(null)
    setSelectedExam(null)
    setSubjects([])
  }

  function pickClass(cls) {
    setSelectedClass(cls)
    setSelectedStream(null)
    if (!cls.streams) {
      setSubjects(buildSubjects(cls.subjects))
    } else {
      setSubjects([])
    }
  }

  function pickStream(stream) {
    setSelectedStream(stream)
    setSubjects(buildSubjects(stream.subjects))
  }

  function pickExam(exam) {
    setSelectedExam(exam)
    setSubjects(buildSubjects(exam.subjects))
  }

  const toggleSubject = name =>
    setSubjects(prev => prev.map(s => s.name === name ? { ...s, selected: !s.selected } : s))

  const setPriority = (name, priority) =>
    setSubjects(prev => prev.map(s => s.name === name ? { ...s, priority } : s))

  // ── Time / plan calc ───────────────────────────────────────────────────────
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

  // ── Validation ─────────────────────────────────────────────────────────────
  const canStep2  = form.name && form.email && form.password
  const canStep3  = examType === 'competitive'
    ? !!selectedExam
    : !!selectedBoard && !!selectedClass && (selectedClass.streams ? !!selectedStream : true) && selected.length > 0
  const canSubmit = selected.length > 0 && studyStartTime < studyEndTime

  // ── Submit ─────────────────────────────────────────────────────────────────
  const submit = async () => {
    if (!canSubmit) return toast.error('Check study time range and select at least one subject')
    setLoad(true)
    try {
      const targetExam = examType === 'competitive'
        ? selectedExam.name
        : `${selectedBoard.name} Class ${selectedClass.class}${selectedStream ? ` (${selectedStream.name})` : ''}`

      const payload = {
        ...form,
        examType,
        board:            selectedBoard?.name || '',
        stream:           selectedStream?.name || '',
        class:            selectedClass?.class || selectedExam?.id || '',
        studyHoursPerDay,
        studyStartTime,
        studyEndTime,
        targetExam,
        subjects: withMins.map(({ name, priority, dailyMinutes }) => ({ name, priority, dailyMinutes })),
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
        description="Create your free study profile. Select your board, class, stream and subjects to get a personalized plan."
        keywords="register, study profile, Bihar Board, CBSE, JEE, NEET, UPSC, study planner"
        noindex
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
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Smart Study Planner</p>
          <div className="flex justify-center gap-2 mt-3">
            {[1, 2, 3].map(s => (
              <motion.div key={s}
                animate={{ backgroundColor: step >= s ? '#4f46e5' : '#e5e7eb', width: step === s ? 32 : 12 }}
                className="h-2 rounded-full"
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
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button"
                onClick={() => { if (!canStep2) return toast.error('Fill all required fields'); setStep(2) }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition"
              >Continue →</motion.button>
            </motion.div>
          )}

          {/* ── STEP 2: Board / Exam + Class + Stream + Subjects ── */}
          {step === 2 && (
            <motion.div key="s2"
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="space-y-4"
            >
              <h2 className="font-semibold text-gray-700 dark:text-gray-300">🎓 Select Board / Exam</h2>

              {/* Exam type toggle */}
              <div className="grid grid-cols-2 gap-3">
                {['board', 'competitive'].map(t => (
                  <button key={t} type="button"
                    onClick={() => { setExamType(t); setSelectedBoard(null); setSelectedClass(null); setSelectedStream(null); setSelectedExam(null); setSubjects([]) }}
                    className={`py-2.5 rounded-xl font-semibold text-sm border-2 transition ${
                      examType === t
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                    }`}
                  >
                    {t === 'board' ? '🏫 School Board' : '🏆 Competitive Exam'}
                  </button>
                ))}
              </div>

              {/* Board selection */}
              {examType === 'board' && (
                <AnimatePresence>
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                    <p className={labelCls}>Select Board</p>
                    <div className="grid grid-cols-2 gap-2">
                      {boardsData.boards.map(b => (
                        <button key={b.id} type="button"
                          onClick={() => pickBoard(b)}
                          className={`py-2 px-3 rounded-xl text-sm font-semibold border-2 transition text-left ${
                            selectedBoard?.id === b.id
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                          }`}
                        >
                          <span className="block">{b.name}</span>
                          <span className="text-xs opacity-70">{b.type}</span>
                        </button>
                      ))}
                    </div>

                    {/* Class selection */}
                    {selectedBoard && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <p className={labelCls}>Select Class</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedBoard.classes.map(cls => (
                            <button key={cls.class} type="button"
                              onClick={() => pickClass(cls)}
                              className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition ${
                                selectedClass?.class === cls.class
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                              }`}
                            >Class {cls.class}</button>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Stream selection */}
                    {selectedClass?.streams && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <p className={labelCls}>Select Stream</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedClass.streams.map(st => (
                            <button key={st.name} type="button"
                              onClick={() => pickStream(st)}
                              className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition ${
                                selectedStream?.name === st.name
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                              }`}
                            >{st.name}</button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}

              {/* Competitive exam selection */}
              {examType === 'competitive' && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p className={labelCls}>Select Exam</p>
                  <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                    {boardsData.competitiveExams.map(ex => (
                      <button key={ex.id} type="button"
                        onClick={() => pickExam(ex)}
                        className={`py-2 px-3 rounded-xl text-sm font-semibold border-2 transition text-left ${
                          selectedExam?.id === ex.id
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                        }`}
                      >{ex.name}</button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Subject list */}
              {subjects.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <p className={labelCls}>📖 Subjects <span className="text-gray-400 font-normal">(toggle & set priority)</span></p>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {subjects.map((sub, i) => (
                      <motion.div key={sub.name}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 border transition ${
                          sub.selected
                            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800'
                            : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-50'
                        }`}
                      >
                        <label className="flex items-center gap-3 cursor-pointer flex-1">
                          <input type="checkbox" checked={sub.selected} onChange={() => toggleSubject(sub.name)}
                            className="w-4 h-4 accent-indigo-600" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{sub.name}</span>
                        </label>
                        {sub.selected && (
                          <div className="flex gap-1">
                            {PRIORITIES.map(p => (
                              <button key={p} type="button" onClick={() => setPriority(sub.name, p)}
                                className={`text-xs px-2 py-0.5 rounded-full font-semibold border transition ${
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
                    {selected.length} selected · High = more study time
                  </p>
                </motion.div>
              )}

              <div className="flex gap-3 pt-1">
                <motion.button whileTap={{ scale: 0.97 }} type="button" onClick={() => setStep(1)}
                  className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-semibold py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >← Back</motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button"
                  onClick={() => { if (!canStep3) return toast.error('Complete board/exam and subject selection'); setStep(3) }}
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
                  <label className={labelCls}>Start Time</label>
                  <select value={studyStartTime} onChange={e => setStart(e.target.value)} className={inputCls}>
                    {HOURS_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>End Time</label>
                  <select value={studyEndTime} onChange={e => setEnd(e.target.value)} className={inputCls}>
                    {HOURS_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {studyStartTime >= studyEndTime && (
                <p className="text-xs text-red-500">⚠️ End time must be after start time</p>
              )}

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
                          <span className="text-gray-500 dark:text-gray-400 font-mono">{sub.dailyMinutes} min/day</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-indigo-500 dark:text-indigo-400 mt-2">
                    {studyHoursPerDay}h total · every subject daily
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
