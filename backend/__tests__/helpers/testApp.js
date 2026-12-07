// Mirrors the app wiring in ../../index.js WITHOUT connecting to MongoDB or listening.
// index.js builds the app, connects and listens in one file, so it cannot be required in tests.
// Keep this in sync with index.js (or split index.js into app.js + index.js and import app here).
const express = require('express')

function buildApp() {
  const app = express()
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))
  app.get('/', (req, res) => res.json({ success: true, message: 'API running', version: '2.0' }))
  app.use('/api/auth',       require('../../routes/auth'))
  app.use('/api/user',       require('../../routes/user'))
  app.use('/api/plans',      require('../../routes/plans'))
  app.use('/api/sessions',   require('../../routes/sessions'))
  app.use('/api/analytics',  require('../../routes/analytics'))
  app.use('/api/contact',    require('../../routes/contact'))
  app.use('/api/suggestion', require('../../routes/suggestion'))
  app.use((req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` }))
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => res.status(500).json({ success: false, message: err.message || 'Internal server error' }))
  return app
}

module.exports = { buildApp }
