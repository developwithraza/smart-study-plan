import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { usePlan } from '../context/PlanContext'
import { updateProfile, generatePlan } from '../api/api'
import SEO from '../components/SEO'

const BIHAR_BOARD_SUBJECTS = {
  '10': ['Mathematics','Science','Social Science','Hindi','English','Sanskrit/Urdu'],
  '11': ['Physics','Chemistry','Mathematics','Biology','English','Hindi'],
  '12': ['Physics','Chemistry','Mathematics','Biology','English','Hindi'],
}
const PRIORITIES  = ['High', 'Medium', 'Low']
const priorityBg  = { High: 'bg-red-500', Medium: 'bg-yellow-500', Low: 'bg-green-500' }
const HOURS_OPT   = Array.from({ length: 13 }, (_, i) => `${String(i + 6).padStart(2,'0')}:00`)

export default function Settings() {
  const { user, setUser } = useAuth()
  const { dark, toggle }  = useTheme()
  const { setPlan }       = usePlan()
  const navigate          = useNavigate()

  const currentClass    = user?.class || '12'
  const classSubjects   = BIHAR_BOARD_SUBJECTS[currentClass] || BIHAR_BOARD_SUBJECTS['12']

  // Build subjects: use user's saved ones, fill in any missing from class list
  const initSubjects = classSubjects.map(name => {
    const found = user?.subjects?.find(s => s.name === name)
    return { name, priority: found?.priority || 'Medium', selected: !!found || true }
  })

  const [form, setForm] = useState({
    name:           user?.name || '',
    class:          currentClass,
    targetDate:     user?.targetDate ? user.targetDate.slice(0, 10) : '',
    targetExam:     user?.targetExam || `Bihar Board Class ${currentClass}`,
    studyStartTime: user?.studyStartTime || '08:00',
    studyEndTime:   user?.studyEndTime   || '14:00',
  })
  const [subjects, setSubjects] = useState(initSubjects)
  const [loading, setLoading]   = useState(false)

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const changeClass = (cls) => {
    setForm(f => ({ ...f, class: cls, targetExam: `Bihar Board Class ${cls}` }))
    const newSubs = (BIHAR_BOARD_SUBJECTS[cls] || []).map(name => {
      const found = subjects.find(s => s.name === name)
      return { name, priority: found?.priority || 'Medium', selected: true }
    })
    setSubjects(newSubs)
  }

  const toggleSubject = (name) =>
    setSubjects(prev => prev.map(s => s.name === name ? { ...s, selected: !s.selected } : s))

  const setPriority = (name, priority) =>
    setSubjects(prev => prev.map(s => s.name === name ? { ...s, priority } : s))

  // Preview daily minutes
  const startMins  = parseInt(form.studyStartTime) * 60 + parseInt(form.studyStartTime.split(':')[1] || 0)
  const endMins    = parseInt(form.studyEndTime)   * 60 + parseInt(form.studyEndTime.split(':')[1]   || 0)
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

  const submit = async e => {
    e.preventDefault()
    if (form.studyStartTime >= form.studyEndTime) return toast.error('End time must be after start time')
    if (selected.length === 0) return toast.error('Select at least one subject')
    setLoading(true)
    try {
      const payload = {
        ...form,
        studyHoursPerDay: +(windowMins / 60).toFixed(1),
        subjects: withMins.map(({ name, priority, dailyMinutes }) => ({ name, priority, dailyMinutes })),
      }
      const { data } = await updateProfile(payload)
      setUser(data)
      toast.success('Profile updated!')
      if (confirm('Regenerate study plan with new settings?')) {
        const { data: newPlan } = await generatePlan({ subjects: data.subjects, studyStartTime: data.studyStartTime, studyEndTime: data.studyEndTime })
        setPlan(newPlan)
        toast.success('New plan generated!')
        navigate('/planner')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setLoading(false) }
  }

  const card     = "bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 space-y-4 transition-colors"
  const inputCls = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
  const labelCls = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <SEO
        title="Settings"
        description="Customize your Bihar Board study profile. Update your class, subjects, priorities, study time window and regenerate your weekly plan."
        keywords="study settings, Bihar Board profile, update subjects, study time settings"
      />
      <motion.h1 initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-gray-800 dark:text-white mb-6">⚙️ Settings</motion.h1>

      <form onSubmit={submit} className="space-y-6">
        {/* Appearance */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className={card}>
          <h2 className="font-semibold text-gray-700 dark:text-gray-300">🎨 Appearance</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Dark Mode</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">Switch between light and dark theme</p>
            </div>
            <motion.button type="button" onClick={toggle} whileTap={{ scale: 0.9 }}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${dark ? 'bg-indigo-600' : 'bg-gray-300'}`}>
              <motion.span
                animate={{ x: dark ? 24 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow"
              />
            </motion.button>
          </div>
        </motion.div>

        {/* Personal info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={card}>
          <h2 className="font-semibold text-gray-700 dark:text-gray-300">👤 Personal Info</h2>
          <div><label className={labelCls}>Full Name</label>
            <input name="name" value={form.name} onChange={handle} required className={inputCls} /></div>
          <div><label className={labelCls}>Target Exam</label>
            <input name="targetExam" value={form.targetExam} onChange={handle} className={inputCls} /></div>
          <div><label className={labelCls}>Exam Date</label>
            <input name="targetDate" type="date" value={form.targetDate} onChange={handle} className={inputCls} /></div>
        </motion.div>

        {/* Class selection */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className={card}>
          <h2 className="font-semibold text-gray-700 dark:text-gray-300">🎓 Class (Bihar Board)</h2>
          <div className="grid grid-cols-3 gap-3">
            {['10','11','12'].map(cls => (
              <motion.button key={cls} type="button" onClick={() => changeClass(cls)}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                className={`py-3 rounded-xl font-bold text-sm border-2 transition ${
                  form.class === cls
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                }`}>Class {cls}</motion.button>
            ))}
          </div>
        </motion.div>

        {/* Study time range */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={card}>
          <h2 className="font-semibold text-gray-700 dark:text-gray-300">⏰ Daily Study Window</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelCls}>Start Time</label>
              <select name="studyStartTime" value={form.studyStartTime} onChange={handle} className={inputCls}>
                {HOURS_OPT.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>End Time</label>
              <select name="studyEndTime" value={form.studyEndTime} onChange={handle} className={inputCls}>
                {HOURS_OPT.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          {form.studyStartTime >= form.studyEndTime
            ? <p className="text-xs text-red-500">⚠️ End time must be after start time</p>
            : <p className="text-xs text-gray-400 dark:text-gray-500">{windowMins} min total · {+(windowMins/60).toFixed(1)}h per day</p>
          }
        </motion.div>

        {/* Subject priorities */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className={card}>
          <h2 className="font-semibold text-gray-700 dark:text-gray-300">📖 Subjects & Priorities</h2>
          <p className="text-xs text-gray-400 dark:text-gray-500">High = more daily study time · Uncheck to exclude from plan</p>
          <div className="space-y-2">
            {subjects.map((sub, i) => (
              <motion.div key={sub.name}
                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.04 }}
                className={`flex items-center justify-between rounded-xl p-3 border transition ${
                  sub.selected
                    ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                    : 'opacity-50 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                }`}
              >
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sub.selected} onChange={() => toggleSubject(sub.name)}
                    className="w-4 h-4 accent-indigo-600" />
                  <span className="font-medium text-gray-700 dark:text-gray-300 text-sm">{sub.name}</span>
                  {sub.selected && withMins.find(s => s.name === sub.name) && (
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                      {withMins.find(s => s.name === sub.name)?.dailyMinutes}min/day
                    </span>
                  )}
                </label>
                {sub.selected && (
                  <div className="flex gap-1.5">
                    {PRIORITIES.map(p => (
                      <motion.button key={p} type="button" onClick={() => setPriority(sub.name, p)}
                        whileTap={{ scale: 0.88 }}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold transition border ${
                          sub.priority === p
                            ? `${priorityBg[p]} text-white border-transparent`
                            : 'bg-white dark:bg-gray-600 text-gray-500 dark:text-gray-300 border-gray-300 dark:border-gray-500 hover:border-indigo-400'
                        }`}>{p}</motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          type="submit" disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition"
        >{loading ? 'Saving...' : '💾 Save Settings'}</motion.button>
      </form>
    </div>
  )
}
