const generateWeeklyPlan = require('../utils/planGenerator')

const DAYS    = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const WEEKDAYS = DAYS.slice(0, 5)
const HHMM    = /^([01]\d|2[0-3]):[0-5]\d$/

const toMins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const slotsFor = (slots, day) => slots.filter(s => s.day === day)
const studyMinsBySubject = (slots) => slots.filter(s => !s.isBreak).reduce((acc, s) => {
  acc[s.subject] = (acc[s.subject] || 0) + s.duration
  return acc
}, {})

const user = (overrides = {}) => ({
  studyStartTime: '08:00',
  studyEndTime:   '14:00',
  subjects: [
    { name: 'Math',    priority: 'High' },
    { name: 'English', priority: 'Medium' },
    { name: 'Art',     priority: 'Low' },
  ],
  ...overrides,
})

describe('generateWeeklyPlan', () => {
  it('produces slots for all 7 days, Monday to Sunday', () => {
    const { slots } = generateWeeklyPlan(user())
    expect([...new Set(slots.map(s => s.day))]).toEqual(DAYS)
  })

  it('schedules every subject on every day', () => {
    const { slots } = generateWeeklyPlan(user())
    for (const day of DAYS) {
      const subjects = new Set(slotsFor(slots, day).filter(s => !s.isBreak).map(s => s.subject))
      expect(subjects).toEqual(new Set(['Math', 'English', 'Art']))
    }
  })

  it('splits daily time High > Medium > Low in a 3:2:1 ratio', () => {
    const { slots } = generateWeeklyPlan(user())
    const mins = studyMinsBySubject(slotsFor(slots, 'Monday'))
    expect(mins.Math).toBeGreaterThan(mins.English)
    expect(mins.English).toBeGreaterThan(mins.Art)
    // floor() rounding may lose at most 1 minute per subject
    expect(Math.abs(mins.Math - 3 * mins.Art)).toBeLessThanOrEqual(3)
    expect(Math.abs(mins.English - 2 * mins.Art)).toBeLessThanOrEqual(2)
  })

  it('treats an unknown priority like Medium (weight 2)', () => {
    const { slots } = generateWeeklyPlan(user({
      subjects: [{ name: 'A', priority: 'Medium' }, { name: 'B', priority: 'whatever' }],
    }))
    const mins = studyMinsBySubject(slotsFor(slots, 'Monday'))
    expect(mins.A).toBe(mins.B)
  })

  it('never creates a study chunk longer than 50 minutes', () => {
    const { slots } = generateWeeklyPlan(user({ studyEndTime: '20:00' }))
    for (const s of slots.filter(s => !s.isBreak)) expect(s.duration).toBeLessThanOrEqual(50)
  })

  it('follows a full 50-minute chunk with a 10-minute break when the subject continues', () => {
    const { slots } = generateWeeklyPlan(user({ subjects: [{ name: 'Math', priority: 'High' }], studyEndTime: '10:00' }))
    const monday = slotsFor(slots, 'Monday')
    expect(monday.map(s => [s.isBreak ? 'Break' : s.subject, s.duration])).toEqual([
      ['Math', 50], ['Break', 10], ['Math', 50], ['Break', 10], ['Math', 20],
    ])
  })

  it('puts a 10-minute break between subjects but not after the last one', () => {
    const { slots } = generateWeeklyPlan(user({
      subjects: [{ name: 'A', priority: 'Low' }, { name: 'B', priority: 'Low' }],
      studyEndTime: '09:10', // 70 min window, 10 min reserved -> 30 + 30
    }))
    const monday = slotsFor(slots, 'Monday')
    expect(monday.map(s => [s.subject, s.duration])).toEqual([['A', 30], ['Break', 10], ['B', 30]])
  })

  it('formats all times as zero-padded HH:mm', () => {
    const { slots } = generateWeeklyPlan(user({ studyStartTime: '07:05', studyEndTime: '09:05' }))
    for (const s of slots) {
      expect(s.startTime).toMatch(HHMM)
      expect(s.endTime).toMatch(HHMM)
    }
    expect(slots[0].startTime).toBe('07:05')
  })

  it('lays slots back to back with each duration matching start/end', () => {
    const { slots } = generateWeeklyPlan(user())
    for (const day of DAYS) {
      const daySlots = slotsFor(slots, day)
      expect(daySlots[0].startTime).toBe('08:00')
      daySlots.forEach((s, i) => {
        expect(toMins(s.endTime) - toMins(s.startTime)).toBe(s.duration)
        if (i > 0) expect(s.startTime).toBe(daySlots[i - 1].endTime)
      })
    }
  })

  it('gives weekend days about 1.5x the weekday study time', () => {
    const { slots } = generateWeeklyPlan(user())
    const total = (day) => slotsFor(slots, day).filter(s => !s.isBreak).reduce((a, s) => a + s.duration, 0)
    expect(total('Saturday') / total('Monday')).toBeCloseTo(1.5, 1)
    expect(total('Sunday')).toBe(total('Saturday'))
  })

  it('marks every slot as not completed and flags breaks', () => {
    const { slots } = generateWeeklyPlan(user())
    for (const s of slots) {
      expect(s.completed).toBe(false)
      expect(s.isBreak).toBe(s.subject === 'Break')
    }
  })

  it('works with a single subject', () => {
    const { slots } = generateWeeklyPlan(user({ subjects: [{ name: 'Physics', priority: 'Low' }] }))
    expect(new Set(slots.filter(s => !s.isBreak).map(s => s.subject))).toEqual(new Set(['Physics']))
  })

  it('falls back to six default subjects when the user has none', () => {
    const { slots } = generateWeeklyPlan(user({ subjects: [] }))
    const subjects = new Set(slotsFor(slots, 'Monday').filter(s => !s.isBreak).map(s => s.subject))
    expect(subjects).toEqual(new Set(['Math', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi']))
  })

  it('falls back to 08:00-14:00 when the user has no study window', () => {
    const { slots } = generateWeeklyPlan({ subjects: [{ name: 'Math', priority: 'High' }] })
    expect(slots[0].startTime).toBe('08:00')
  })

  // BUG: utils/planGenerator.js:52-56,88-89 — the 10-minute breaks *inside* a subject (after each
  // 50-minute chunk) are never budgeted; only (subjects - 1) * 10 between-subject breaks are reserved.
  // With the default user (08:00-14:00, 6 default subjects) Monday ends at 14:28, not 14:00.
  test.failing('keeps weekday slots inside the study window (default subjects)', () => {
    const { slots } = generateWeeklyPlan(user({ subjects: [] }))
    for (const day of WEEKDAYS) {
      const last = slotsFor(slots, day).at(-1)
      expect(toMins(last.endTime)).toBeLessThanOrEqual(toMins('14:00'))
    }
  })

  // BUG: same root cause — one subject, 08:00-10:00 produces 50 + 10 + 50 + 10 + 20 = 140 min, ending 10:20.
  test.failing('keeps a single-subject weekday inside the study window', () => {
    const { slots } = generateWeeklyPlan(user({ subjects: [{ name: 'Math', priority: 'High' }], studyEndTime: '10:00' }))
    expect(slotsFor(slots, 'Monday').at(-1).endTime <= '10:00').toBe(true)
  })

  // BUG: utils/planGenerator.js:75,89 — Math.max(60, ...) forces at least 60 minutes of study, so a
  // 30-minute window (08:00-08:30) gets a plan running until 09:00.
  test.failing('does not schedule past a window shorter than one chunk', () => {
    const { slots } = generateWeeklyPlan(user({ subjects: [{ name: 'Math', priority: 'High' }], studyEndTime: '08:30' }))
    expect(toMins(slotsFor(slots, 'Monday').at(-1).endTime)).toBeLessThanOrEqual(toMins('08:30'))
  })

  // BUG: utils/planGenerator.js:75 — an end time earlier than the start time (e.g. overnight 22:00-02:00
  // or a typo) is silently turned into a 60-minute window instead of being rejected or wrapped.
  test.failing('handles an overnight window (22:00-02:00) as 4 hours', () => {
    const { slots } = generateWeeklyPlan(user({
      subjects: [{ name: 'Math', priority: 'High' }], studyStartTime: '22:00', studyEndTime: '02:00',
    }))
    const mins = studyMinsBySubject(slotsFor(slots, 'Monday'))
    expect(mins.Math).toBeGreaterThan(120)
  })

  // BUG: utils/planGenerator.js:103-105 — totalHours is computed from the pre-rounding budget, not from the
  // slots actually produced (allocateDailyMinutes floors each subject). Default user: reports 41.3h, slots sum to 41.1h.
  test.failing('reports totalHours equal to the study time actually scheduled', () => {
    const { slots, totalHours } = generateWeeklyPlan(user({ subjects: [] }))
    const scheduled = slots.filter(s => !s.isBreak).reduce((a, s) => a + s.duration, 0)
    expect(totalHours).toBe(+(scheduled / 60).toFixed(1))
  })

  it('is pure: does not mutate the input user or subjects', () => {
    const u = user()
    const copy = JSON.parse(JSON.stringify(u))
    generateWeeklyPlan(u)
    expect(u).toEqual(copy)
  })
})
