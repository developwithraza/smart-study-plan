/**
 * Generates a weekly study plan:
 * - Every subject appears every day
 * - Study time is taken from user's studyStartTime → studyEndTime
 * - Priority sets daily minutes: High=most, Medium=mid, Low=least
 * - 10 min break after every 50 min chunk (Pomodoro)
 */

const DAYS     = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
const WEEKEND  = ['Saturday','Sunday']

function addMinutes(time, mins) {
  const [h, m] = time.split(':').map(Number)
  const total  = h * 60 + m + mins
  const nh     = Math.floor(total / 60) % 24
  const nm     = total % 60
  return `${String(nh).padStart(2,'0')}:${String(nm).padStart(2,'0')}`
}

function timeToMins(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/**
 * Given subjects with priority, distribute available daily minutes
 * proportionally by priority weight, every subject gets time every day.
 */
function allocateDailyMinutes(subjects, availableMins) {
  const weights  = { High: 3, Medium: 2, Low: 1 }
  const totalW   = subjects.reduce((s, sub) => s + (weights[sub.priority] || 2), 0)
  return subjects.map(sub => ({
    ...sub,
    dailyMinutes: Math.floor((weights[sub.priority] || 2) / totalW * availableMins)
  }))
}

function buildDaySlots(day, allocatedSubjects, startTime) {
  const slots   = []
  let   current = startTime

  for (const sub of allocatedSubjects) {
    let remaining = sub.dailyMinutes
    while (remaining > 0) {
      const chunk  = Math.min(50, remaining)
      const end    = addMinutes(current, chunk)
      slots.push({ day, subject: sub.name, startTime: current, endTime: end, duration: chunk, isBreak: false, completed: false })
      current   = end
      remaining -= chunk

      // 10 min break after 50 min chunk if more study remains for any subject
      if (chunk === 50 && remaining > 0) {
        const bEnd = addMinutes(current, 10)
        slots.push({ day, subject: 'Break', startTime: current, endTime: bEnd, duration: 10, isBreak: true, completed: false })
        current = bEnd
      }
    }
    // 10 min break between subjects
    if (sub !== allocatedSubjects[allocatedSubjects.length - 1]) {
      const bEnd = addMinutes(current, 10)
      slots.push({ day, subject: 'Break', startTime: current, endTime: bEnd, duration: 10, isBreak: true, completed: false })
      current = bEnd
    }
  }
  return slots
}

function generateWeeklyPlan(user) {
  const startTime = user.studyStartTime || '08:00'
  const endTime   = user.studyEndTime   || '14:00'
  const startMins = timeToMins(startTime)
  const endMins   = timeToMins(endTime)

  // Total available study window in minutes (excluding breaks estimate ~10min per subject)
  const windowMins   = Math.max(60, endMins - startMins)
  // Reserve ~10 min break slots between subjects
  const subjects     = (user.subjects && user.subjects.length > 0)
    ? user.subjects
    : [
        { name: 'Math',    priority: 'High'   },
        { name: 'Physics', priority: 'High'   },
        { name: 'Chemistry', priority: 'High' },
        { name: 'Biology', priority: 'Medium' },
        { name: 'English', priority: 'Medium' },
        { name: 'Hindi',   priority: 'Low'    },
      ]

  const breakBuffer   = (subjects.length - 1) * 10
  const netStudyMins  = Math.max(60, windowMins - breakBuffer)

  // Weekend gets 1.5x time by extending end time equivalent
  const weekendNetMins = Math.round(netStudyMins * 1.5)

  const weekdayAlloc  = allocateDailyMinutes(subjects, netStudyMins)
  const weekendAlloc  = allocateDailyMinutes(subjects, weekendNetMins)

  const allSlots = []
  for (const day of DAYS) {
    const isWeekend = WEEKEND.includes(day)
    allSlots.push(...buildDaySlots(day, isWeekend ? weekendAlloc : weekdayAlloc, startTime))
  }

  const totalHours = +(
    (netStudyMins * 5 + weekendNetMins * 2) / 60
  ).toFixed(1)

  return { slots: allSlots, totalHours }
}

module.exports = generateWeeklyPlan
