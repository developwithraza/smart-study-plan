import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  LineChart, Line, CartesianGrid
} from 'recharts'
import { getAnalytics, getSessions, deleteSession } from '../api/api'
import SubjectBadge from '../components/SubjectBadge'
import toast from 'react-hot-toast'
import { useTheme } from '../context/ThemeContext'
import SEO from '../components/SEO'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay }
})

export default function Analytics() {
  const [data, setData]         = useState(null)
  const [sessions, setSessions] = useState([])
  const [loading, setLoad]      = useState(true)
  const { dark } = useTheme()

  const fetchAll = async () => {
    setLoad(true)
    try {
      const [a, s] = await Promise.all([getAnalytics(), getSessions()])
      setData(a.data); setSessions(s.data)
    } catch { toast.error('Failed to load analytics') }
    finally { setLoad(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this session?')) return
    try {
      await deleteSession(id)
      toast.success('Session deleted')
      setSessions(prev => prev.filter(s => s._id !== id))
      const { data: a } = await getAnalytics(); setData(a)
    } catch { toast.error('Failed to delete') }
  }

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  )

  const axisColor = dark ? '#9ca3af' : '#6b7280'
  const gridColor = dark ? '#374151' : '#f0f0f0'
  const ttStyle   = { background: dark ? '#1f2937' : '#fff', border: `1px solid ${dark ? '#374151' : '#e5e7eb'}`, color: dark ? '#f9fafb' : '#111' }
  const radarData = data?.subjects.map(s => ({ subject: s.name, score: s.avgScore || 0 })) || []
  const card      = "bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 transition-colors"

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <SEO
        title="Study Analytics"
        description="Analyze your study performance with charts. See hours per subject, performance radar, 7-day trend, strong and weak subjects for Bihar Board exam preparation."
        keywords="study analytics, Bihar Board performance, subject wise hours, study progress charts"
      />
      <motion.h1 {...fadeUp(0)} className="text-2xl font-bold text-gray-800 dark:text-white">📊 Study Analytics</motion.h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Hours',    value: data?.totalHours || 0,       icon: '⏰', l: 'bg-blue-50 text-blue-700',   d: 'dark:bg-blue-900/30 dark:text-blue-300' },
          { label: 'Sessions',       value: data?.totalSessions || 0,    icon: '📚', l: 'bg-purple-50 text-purple-700', d: 'dark:bg-purple-900/30 dark:text-purple-300' },
          { label: 'Strong Subjects',value: data?.strong.length || 0,    icon: '💪', l: 'bg-green-50 text-green-700', d: 'dark:bg-green-900/30 dark:text-green-300' },
          { label: 'Weak Subjects',  value: data?.weak.length || 0,      icon: '⚠️', l: 'bg-red-50 text-red-700',     d: 'dark:bg-red-900/30 dark:text-red-300' },
        ].map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 + i * 0.08, type: 'spring', stiffness: 180 }}
            className={`${s.l} ${s.d} rounded-xl p-4 transition-colors`}
          >
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs font-medium opacity-80">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Trend */}
      <motion.div {...fadeUp(0.2)} className={card}>
        <h2 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">📈 Last 7 Days</h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data?.trend || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: axisColor }} tickFormatter={d => d.slice(5)} />
            <YAxis tick={{ fontSize: 11, fill: axisColor }} unit="h" />
            <Tooltip contentStyle={ttStyle} formatter={v => [`${v}h`, 'Hours']} />
            <Line type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Hours per subject */}
      <motion.div {...fadeUp(0.3)} className={card}>
        <h2 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">📚 Hours per Subject</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data?.subjects || []}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: axisColor }} />
            <YAxis tick={{ fontSize: 11, fill: axisColor }} unit="h" />
            <Tooltip contentStyle={ttStyle} formatter={v => [`${v}h`, 'Hours']} />
            <Bar dataKey="totalHours" fill="#6366f1" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Radar */}
      {radarData.some(d => d.score > 0) && (
        <motion.div {...fadeUp(0.4)} className={card}>
          <h2 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">🎯 Performance Radar</h2>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={gridColor} />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: axisColor }} />
              <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
              <Tooltip contentStyle={ttStyle} formatter={v => [`${v}%`, 'Avg Score']} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Strong / Weak */}
      <motion.div {...fadeUp(0.45)} className="grid md:grid-cols-2 gap-4">
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-5 transition-colors">
          <h2 className="font-semibold text-green-700 dark:text-green-400 mb-3">💪 Strong (≥70%)</h2>
          {data?.strong.length === 0
            ? <p className="text-sm text-gray-400 dark:text-gray-500">Complete sessions with scores to see</p>
            : data.strong.map(s => (
              <div key={s.name} className="flex justify-between items-center py-1.5 border-b border-green-100 dark:border-green-800 last:border-0">
                <SubjectBadge subject={s.name} />
                <div><span className="text-sm font-bold text-green-600 dark:text-green-400">{s.avgScore}%</span><span className="text-xs text-gray-400 ml-2">{s.totalHours}h</span></div>
              </div>
            ))}
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-5 transition-colors">
          <h2 className="font-semibold text-red-700 dark:text-red-400 mb-3">⚠️ Weak (&lt;70%)</h2>
          {data?.weak.length === 0
            ? <p className="text-sm text-gray-400 dark:text-gray-500">No weak subjects yet</p>
            : data.weak.map(s => (
              <div key={s.name} className="flex justify-between items-center py-1.5 border-b border-red-100 dark:border-red-800 last:border-0">
                <SubjectBadge subject={s.name} />
                <div><span className="text-sm font-bold text-red-500 dark:text-red-400">{s.avgScore}%</span><span className="text-xs text-gray-400 ml-2">{s.totalHours}h</span></div>
              </div>
            ))}
        </div>
      </motion.div>

      {/* Sessions */}
      <motion.div {...fadeUp(0.5)} className={card}>
        <h2 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">📋 Recent Sessions</h2>
        {sessions.length === 0
          ? <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">No sessions yet. Use the Study Timer.</p>
          : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {sessions.slice(0, 20).map((s, i) => (
                <motion.div key={s._id}
                  initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl transition-colors"
                >
                  <SubjectBadge subject={s.subject} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{s.actualMinutes}min</span>
                      {s.breakMinutes > 0 && <span className="text-xs text-gray-400 dark:text-gray-500">· {s.breakMinutes}min break</span>}
                      {s.score != null && <span className={`text-xs font-bold ${s.score >= 70 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>{s.score}%</span>}
                    </div>
                    {s.notes && <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{s.notes}</p>}
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">{new Date(s.date).toLocaleDateString()}</span>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleDelete(s._id)}
                    className="text-red-400 hover:text-red-600 text-xs flex-shrink-0">✕</motion.button>
                </motion.div>
              ))}
            </div>
          )}
      </motion.div>
    </div>
  )
}
