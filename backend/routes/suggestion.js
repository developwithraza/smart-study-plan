const router = require('express').Router()
const Suggestion = require('../models/Suggestion')

// POST /api/suggestion
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body
    if (!name || !message)
      return res.status(400).json({ success: false, message: 'name and message are required' })
    const suggestion = await Suggestion.create({ name, email, message })
    res.status(201).json({ success: true, message: 'Suggestion submitted, thank you!', data: suggestion })
  } catch (err) {
    console.error('[suggestion] POST error:', err.message)
    res.status(500).json({ success: false, message: 'Failed to save suggestion' })
  }
})

// GET /api/suggestion  (optional: list all — useful for admin)
router.get('/', async (req, res) => {
  try {
    const suggestions = await Suggestion.find().sort({ createdAt: -1 }).limit(100)
    res.json({ success: true, data: suggestions })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch suggestions' })
  }
})

module.exports = router
