require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')

const app = express()

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── DB ────────────────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => { console.error('DB error:', err.message); process.exit(1) })

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ success: true, message: 'API running', version: '2.0' }))

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'))
app.use('/api/user',       require('./routes/user'))
app.use('/api/plans',      require('./routes/plans'))
app.use('/api/sessions',   require('./routes/sessions'))
app.use('/api/analytics',  require('./routes/analytics'))
app.use('/api/contact',    require('./routes/contact'))
app.use('/api/suggestion', require('./routes/suggestion'))

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  console.warn(`[404] ${req.method} ${req.originalUrl}`)
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` })
})

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.originalUrl}`, err.message)
  res.status(500).json({ success: false, message: err.message || 'Internal server error' })
})

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
