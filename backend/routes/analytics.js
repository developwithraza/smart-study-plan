const router = require('express').Router()
const StudySession = require('../models/StudySession')
const auth = require('../middleware/auth')

// GET /api/analytics/summary
router.get('/summary', auth, async (req, res) => {
  try {
    const sessions = await StudySession.find({ user: req.user._id, completed: true })

    const subjectMap = {}
    sessions.forEach(s => {
      if (!subjectMap[s.subject]) subjectMap[s.subject] = { totalMinutes: 0, totalScore: 0, count: 0 }
      subjectMap[s.subject].totalMinutes += s.actualMinutes || 0
      if (s.score != null) { subjectMap[s.subject].totalScore += s.score; subjectMap[s.subject].count++ }
    })

    const subjects = Object.entries(subjectMap).map(([name, d]) => ({
      name,
      totalMinutes: d.totalMinutes,
      totalHours: +(d.totalMinutes / 60).toFixed(1),
      avgScore: d.count > 0 ? +(d.totalScore / d.count).toFixed(1) : null
    })).sort((a, b) => b.totalMinutes - a.totalMinutes)

    const strong = subjects.filter(s => s.avgScore >= 70)
    const weak   = subjects.filter(s => s.avgScore !== null && s.avgScore < 70)
    const totalHours = +(sessions.reduce((s, x) => s + (x.actualMinutes || 0), 0) / 60).toFixed(1)

    // last 7 days daily trend
    const daily = {}
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i)
      daily[d.toISOString().slice(0, 10)] = 0
    }
    sessions.forEach(s => {
      const key = new Date(s.date).toISOString().slice(0, 10)
      if (daily[key] !== undefined) daily[key] += s.actualMinutes || 0
    })
    const trend = Object.entries(daily).map(([date, mins]) => ({ date, minutes: mins, hours: +(mins/60).toFixed(1) }))

    res.json({ totalHours, totalSessions: sessions.length, subjects, strong, weak, trend })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
