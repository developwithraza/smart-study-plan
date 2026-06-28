const mongoose = require('mongoose')

const slotSchema = new mongoose.Schema({
  day:       { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  subject:   { type: String },
  startTime: { type: String },
  endTime:   { type: String },
  duration:  { type: Number },   // minutes
  isBreak:   { type: Boolean, default: false },
  completed: { type: Boolean, default: false }
}, { _id: true })

const studyPlanSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  weekStart: { type: Date, required: true },
  slots:     [slotSchema],
  totalHours:{ type: Number },
  isActive:  { type: Boolean, default: true }
}, { timestamps: true })

module.exports = mongoose.model('StudyPlan', studyPlanSchema)
