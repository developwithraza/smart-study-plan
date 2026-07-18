const router = require('express').Router()
const Contact = require('../models/contact.models')

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, address } = req.body
    if (!first_name || !last_name || !email || !phone)
      return res.status(400).json({ success: false, message: 'first_name, last_name, email and phone are required' })
    const contact = await Contact.create({ first_name, last_name, email, phone, address })
    res.status(201).json({ success: true, message: 'Message sent successfully!', data: contact })
  } catch (err) {
    console.error('[contact] POST error:', err.message)
    res.status(500).json({ success: false, message: 'Failed to save contact' })
  }
})

// GET /api/contact  (list all contacts)
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 }).limit(100)
    res.json({ success: true, data: contacts })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch contacts' })
  }
})

module.exports = router
