const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name:             { type: String, required: true, trim: true },
    email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:         { type: String, required: true },
    class:            { type: String, default: '12' },
    board:            { type: String, default: 'Bihar Board' },
    stream:           { type: String, default: '' },
    examType:         { type: String, enum: ['board', 'competitive'], default: 'board' },
    studyHoursPerDay: { type: Number, default: 6 },
    studyStartTime:   { type: String, default: '08:00' },
    studyEndTime:     { type: String, default: '14:00' },
    targetDate:       { type: Date },
    targetExam:       { type: String, default: 'Bihar Board Class 12' },
    subjects: [
      {
        name:          { type: String },
        priority:      { type: String, default: 'Medium' },
        dailyMinutes:  { type: Number, default: 60 },
      },
    ],
  },
  { timestamps: true }
)

// Static method to hash password — called manually in auth routes
userSchema.statics.hashPassword = async function (plain) {
  return bcrypt.hash(plain, 10)
}

// Instance method to compare password
userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password)
}

module.exports = mongoose.model('User', userSchema)
