const router = require('express').Router()
const StudyPlan = require('../models/StudyPlan')
const StudySession = require('../models/StudySession')
const auth = require('../middleware/auth')
const generateWeeklyPlan = require('../utils/planGenerator')

// GET /api/plans — get all plans for user
router.get('/', auth, async (req, res) => {
  try {
    const plans = await StudyPlan.find({ user: req.user._id }).sort({ weekStart: -1 })
    res.json(plans)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/plans/active — get current active plan
router.get('/active', auth, async (req, res) => {
  try {
    const plan = await StudyPlan.findOne({ user: req.user._id, isActive: true }).sort({ weekStart: -1 })
    res.json(plan)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/plans/generate — auto-generate new weekly plan
router.post('/generate', auth, async (req, res) => {
  try {
    await StudyPlan.updateMany({ user: req.user._id }, { isActive: false })

    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay() + 1)
    weekStart.setHours(0, 0, 0, 0)

    // Allow caller to pass selected subjects + time range override
    const userOverride = { ...req.user.toObject() }
    if (req.body.subjects && req.body.subjects.length > 0) {
      userOverride.subjects = req.body.subjects
    }
    if (req.body.studyHoursPerDay) userOverride.studyHoursPerDay = req.body.studyHoursPerDay
    if (req.body.studyStartTime)   userOverride.studyStartTime   = req.body.studyStartTime
    if (req.body.studyEndTime)     userOverride.studyEndTime     = req.body.studyEndTime

    const { slots, totalHours } = generateWeeklyPlan(userOverride)
    const plan = await StudyPlan.create({ user: req.user._id, weekStart, slots, totalHours, isActive: true })
    res.status(201).json(plan)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/plans/:planId/slots/:slotId — mark slot complete/incomplete
router.patch('/:planId/slots/:slotId', auth, async (req, res) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.planId, user: req.user._id })
    if (!plan) return res.status(404).json({ message: 'Plan not found' })

    const slot = plan.slots.id(req.params.slotId)
    if (!slot) return res.status(404).json({ message: 'Slot not found' })

    const markingComplete = req.body.completed === true || (req.body.completed === undefined && !slot.completed)

    // Block marking complete if no session saved for this subject today
    if (markingComplete && !slot.isBreak) {
      const today = new Date()
      const dayStart = new Date(today.setHours(0, 0, 0, 0))
      const dayEnd   = new Date(today.setHours(23, 59, 59, 999))
      const session  = await StudySession.findOne({
        user: req.user._id,
        subject: slot.subject,
        completed: true,
        date: { $gte: dayStart, $lte: dayEnd }
      })
      if (!session) {
        return res.status(403).json({
          message: `Please complete your ${slot.subject} session on the Timer page first before marking it done.`,
          requiresSession: true
        })
      }
    }

    slot.completed = req.body.completed ?? !slot.completed
    await plan.save()
    res.json(plan)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
