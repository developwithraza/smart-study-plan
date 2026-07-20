const router = require('express').Router()
const jwt    = require('jsonwebtoken')
const User   = require('../models/User')

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

// ─── POST /api/auth/register ────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { name, email, password, class: userClass, board, stream, examType, studyHoursPerDay, studyStartTime, studyEndTime, targetDate, targetExam, subjects } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required' })
  }

  const exists = await User.findOne({ email: email.trim().toLowerCase() }).catch(() => null)
  if (exists) {
    return res.status(409).json({ success: false, message: 'Email already registered' })
  }

  const hashedPassword = await User.hashPassword(password)

  const user = await User.create({
    name:             name.trim(),
    email:            email.trim().toLowerCase(),
    password:         hashedPassword,
    class:            userClass || '12',
    board:            board || 'Bihar Board',
    stream:           stream || '',
    examType:         examType || 'board',
    studyHoursPerDay: Number(studyHoursPerDay) || 6,
    studyStartTime:   studyStartTime || '08:00',
    studyEndTime:     studyEndTime   || '14:00',
    targetDate:       targetDate || null,
    targetExam:       targetExam || 'Bihar Board Class 12',
    subjects:         Array.isArray(subjects) ? subjects : [],
  }).catch((err) => {
    console.error('User.create error:', err.message)
    return null
  })

  if (!user) {
    return res.status(500).json({ success: false, message: 'Failed to create user' })
  }

  const token = signToken(user._id)

  return res.status(201).json({
    success: true,
    message: 'Registration successful',
    token,
    user: {
      _id:              user._id,
      name:             user.name,
      email:            user.email,
      class:            user.class,
      board:            user.board,
      stream:           user.stream,
      examType:         user.examType,
      studyHoursPerDay: user.studyHoursPerDay,
      studyStartTime:   user.studyStartTime,
      studyEndTime:     user.studyEndTime,
      targetDate:       user.targetDate,
      targetExam:       user.targetExam,
      subjects:         user.subjects,
    },
  })
})

// ─── POST /api/auth/login ───────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' })
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).catch(() => null)
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' })
  }

  const match = await user.matchPassword(password).catch(() => false)
  if (!match) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' })
  }

  const token = signToken(user._id)

  return res.json({
    success: true,
    token,
    user: {
      _id:              user._id,
      name:             user.name,
      email:            user.email,
      class:            user.class,
      board:            user.board,
      stream:           user.stream,
      examType:         user.examType,
      studyHoursPerDay: user.studyHoursPerDay,
      studyStartTime:   user.studyStartTime,
      studyEndTime:     user.studyEndTime,
      targetDate:       user.targetDate,
      targetExam:       user.targetExam,
      subjects:         user.subjects,
    },
  })
})

module.exports = router
