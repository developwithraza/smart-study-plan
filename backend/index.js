require('dotenv').config()

const express  = require('express')
const mongoose = require('mongoose')
const cors     = require('cors')
const helmet   = require('helmet')

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── DB ────────────────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => { console.error('DB error:', err.message); process.exit(1) })

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ success: true, message: 'API running' }))

app.use('/api/auth',      require('./routes/auth'))
app.use('/api/user',      require('./routes/user'))
app.use('/api/plans',     require('./routes/plans'))
app.use('/api/sessions',  require('./routes/sessions'))
app.use('/api/analytics', require('./routes/analytics'))

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }))

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
