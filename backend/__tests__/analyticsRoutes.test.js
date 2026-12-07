const request = require('supertest')
const db      = require('./helpers/db')
const { buildApp } = require('./helpers/testApp')
const { registerUser, bearer } = require('./helpers/factories')
const StudySession = require('../models/StudySession')

let app
beforeAll(async () => { await db.connect(); app = buildApp() })
afterEach(() => db.clear())
afterAll(() => db.close())

const summary = (token) => request(app).get('/api/analytics/summary').set(bearer(token))
const add = (user, data) => StudySession.create({ user: user._id, completed: true, date: new Date(), ...data })

describe('GET /api/analytics/summary', () => {
  it('returns 401 without a token', async () => {
    expect((await request(app).get('/api/analytics/summary')).status).toBe(401)
  })

  it('returns an empty summary with a 7-day zero trend for a new user', async () => {
    const { token } = await registerUser(app)
    const res = await summary(token)
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ totalHours: 0, totalSessions: 0, subjects: [], strong: [], weak: [] })
    expect(res.body.trend).toHaveLength(7)
    expect(res.body.trend.every(d => d.minutes === 0)).toBe(true)
  })

  it('aggregates minutes and average score per subject, sorted by time', async () => {
    const { token, user } = await registerUser(app)
    await add(user, { subject: 'Math', actualMinutes: 60, score: 80 })
    await add(user, { subject: 'Math', actualMinutes: 30, score: 60 })
    await add(user, { subject: 'Physics', actualMinutes: 120 })
    const res = await summary(token)
    expect(res.body.totalSessions).toBe(3)
    expect(res.body.totalHours).toBe(3.5)
    expect(res.body.subjects).toEqual([
      { name: 'Physics', totalMinutes: 120, totalHours: 2, avgScore: null },
      { name: 'Math', totalMinutes: 90, totalHours: 1.5, avgScore: 70 },
    ])
  })

  it('classifies avgScore >= 70 as strong and < 70 as weak, ignoring unscored subjects', async () => {
    const { token, user } = await registerUser(app)
    await add(user, { subject: 'Math', actualMinutes: 10, score: 70 })
    await add(user, { subject: 'Hindi', actualMinutes: 10, score: 69 })
    await add(user, { subject: 'Art', actualMinutes: 10 })
    const res = await summary(token)
    expect(res.body.strong.map(s => s.name)).toEqual(['Math'])
    expect(res.body.weak.map(s => s.name)).toEqual(['Hindi'])
  })

  it('counts a score of 0 in the average', async () => {
    const { token, user } = await registerUser(app)
    await add(user, { subject: 'Math', actualMinutes: 10, score: 0 })
    await add(user, { subject: 'Math', actualMinutes: 10, score: 100 })
    expect((await summary(token)).body.subjects[0].avgScore).toBe(50)
  })

  it('ignores sessions not marked completed', async () => {
    const { token, user } = await registerUser(app)
    await add(user, { subject: 'Math', actualMinutes: 60, completed: false })
    expect((await summary(token)).body.totalSessions).toBe(0)
  })

  it("never includes another user's sessions", async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    await add(b.user, { subject: 'Secret', actualMinutes: 999, score: 10 })
    const res = await summary(a.token)
    expect(res.body.totalSessions).toBe(0)
    expect(res.body.subjects).toEqual([])
  })

  it("puts today's minutes into the last trend bucket", async () => {
    const { token, user } = await registerUser(app)
    await add(user, { subject: 'Math', actualMinutes: 45 })
    const res = await summary(token)
    expect(res.body.trend.at(-1).minutes).toBe(45)
  })

  it('leaves sessions older than 7 days out of the trend but in the totals', async () => {
    const { token, user } = await registerUser(app)
    const old = new Date(); old.setDate(old.getDate() - 30)
    await add(user, { subject: 'Math', actualMinutes: 60, date: old })
    const res = await summary(token)
    expect(res.body.totalHours).toBe(1)
    expect(res.body.trend.reduce((a, d) => a + d.minutes, 0)).toBe(0)
  })
})
