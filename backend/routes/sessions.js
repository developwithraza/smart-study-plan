const router = require('express').Router()
const StudySession = require('../models/StudySession')
const auth = require('../middleware/auth')

// GET /api/sessions — get all sessions (optionally filter by subject/date)
router.get('/', auth, async (req, res) => {
  try {
    const filter = { user: req.user._id }
    if (req.query.subject) filter.subject = req.query.subject
    if (req.query.date) {
      const d = new Date(req.query.date)
      filter.date = { $gte: new Date(d.setHours(0,0,0,0)), $lt: new Date(d.setHours(23,59,59,999)) }
    }
    const sessions = await StudySession.find(filter).sort({ date: -1 }).limit(100)
    res.json(sessions)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/sessions — save a completed study session
router.post('/', auth, async (req, res) => {
  try {
    const { subject, plannedMinutes, actualMinutes, breakMinutes, score, notes, date } = req.body
    if (!subject) return res.status(400).json({ message: 'subject required' })
    const session = await StudySession.create({
      user: req.user._id, subject, plannedMinutes, actualMinutes, breakMinutes, score, notes,
      date: date || new Date(), completed: true
    })
    res.status(201).json(session)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/sessions/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await StudySession.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    res.json({ message: 'Session deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
