const mongoose = require('mongoose')

const studySessionSchema = new mongoose.Schema({
  user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject:        { type: String, required: true },
  plannedMinutes: { type: Number, default: 0 },
  actualMinutes:  { type: Number, default: 0 },
  breakMinutes:   { type: Number, default: 0 },
  score:          { type: Number, min: 0, max: 100, default: null }, // self-assessment
  notes:          { type: String },
  date:           { type: Date, default: Date.now },
  completed:      { type: Boolean, default: false }
}, { timestamps: true })

module.exports = mongoose.model('StudySession', studySessionSchema)
