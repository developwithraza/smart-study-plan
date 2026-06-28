const router = require('express').Router()
const User = require('../models/User')
const auth = require('../middleware/auth')

// GET /api/user/profile
router.get('/profile', auth, (req, res) => res.json(req.user))

// PUT /api/user/profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, class: userClass, studyHoursPerDay, studyStartTime, studyEndTime, targetDate, targetExam, subjects } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, class: userClass, studyHoursPerDay, studyStartTime, studyEndTime, targetDate, targetExam, subjects },
      { new: true, runValidators: true }
    ).select('-password')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
