const request  = require('supertest')
const mongoose = require('mongoose')
const db       = require('./helpers/db')
const { buildApp } = require('./helpers/testApp')
const { registerUser, bearer } = require('./helpers/factories')
const StudySession = require('../models/StudySession')

let app
beforeAll(async () => { await db.connect(); app = buildApp() })
afterEach(() => db.clear())
afterAll(() => db.close())

const save = (token, body) => request(app).post('/api/sessions').set(bearer(token)).send(body)

describe('auth guard on /api/sessions', () => {
  it.each([['get', '/api/sessions'], ['post', '/api/sessions'], ['delete', '/api/sessions/abc']])(
    '%s %s returns 401 without a token', async (method, path) => {
      expect((await request(app)[method](path)).status).toBe(401)
    })
})

describe('POST /api/sessions', () => {
  it('saves a completed session owned by the caller', async () => {
    const { token, user } = await registerUser(app)
    const res = await save(token, { subject: 'Math', plannedMinutes: 50, actualMinutes: 45, breakMinutes: 5, score: 80, notes: 'ok' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ user: user._id, subject: 'Math', actualMinutes: 45, score: 80, completed: true })
  })

  it('ignores a `user` field in the body (cannot save as someone else)', async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    const res = await save(a.token, { subject: 'Math', user: b.user._id })
    expect(res.body.user).toBe(a.user._id)
  })

  it('returns 400 when subject is missing', async () => {
    const { token } = await registerUser(app)
    const res = await save(token, { actualMinutes: 10 })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('subject required')
  })

  it('defaults the date to now', async () => {
    const { token } = await registerUser(app)
    const before = Date.now()
    const res = await save(token, { subject: 'Math' })
    expect(new Date(res.body.date).getTime()).toBeGreaterThanOrEqual(before - 1000)
  })

  it('does not persist an out-of-range score', async () => {
    const { token } = await registerUser(app)
    await save(token, { subject: 'Math', score: 150 })
    expect(await StudySession.countDocuments()).toBe(0)
  })

  // BUG: routes/sessions.js:22-33 — a validation error (score outside 0-100) is answered with 500 and the
  // raw Mongoose message instead of 400.
  test.failing('returns 400 for a score above 100', async () => {
    const { token } = await registerUser(app)
    const res = await save(token, { subject: 'Math', score: 150 })
    expect(res.status).toBe(400)
  })

  // BUG: routes/sessions.js:24-28 — `completed: true` is forced and minutes are not validated, so negative
  // durations are accepted and count toward analytics.
  test.failing('rejects negative actualMinutes', async () => {
    const { token } = await registerUser(app)
    const res = await save(token, { subject: 'Math', actualMinutes: -500 })
    expect(res.status).toBe(400)
  })
})

describe('GET /api/sessions', () => {
  it("returns only the caller's sessions", async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    await save(a.token, { subject: 'Math' })
    await save(b.token, { subject: 'Physics' })
    const res = await request(app).get('/api/sessions').set(bearer(a.token))
    expect(res.status).toBe(200)
    expect(res.body.map(s => s.subject)).toEqual(['Math'])
  })

  it('filters by subject', async () => {
    const { token } = await registerUser(app)
    await save(token, { subject: 'Math' })
    await save(token, { subject: 'Physics' })
    const res = await request(app).get('/api/sessions?subject=Physics').set(bearer(token))
    expect(res.body.map(s => s.subject)).toEqual(['Physics'])
  })

  it('filters by date (that day only)', async () => {
    const { token } = await registerUser(app)
    await save(token, { subject: 'Math', date: new Date(2026, 0, 10, 9, 0) })
    await save(token, { subject: 'Math', date: new Date(2026, 0, 11, 9, 0) })
    const res = await request(app).get('/api/sessions').query({ date: new Date(2026, 0, 10, 12).toISOString() }).set(bearer(token))
    expect(res.body).toHaveLength(1)
    expect(new Date(res.body[0].date).getDate()).toBe(10)
  })

  it('returns newest first', async () => {
    const { token } = await registerUser(app)
    await save(token, { subject: 'Old', date: new Date('2026-01-01') })
    await save(token, { subject: 'New', date: new Date('2026-02-01') })
    const res = await request(app).get('/api/sessions').set(bearer(token))
    expect(res.body.map(s => s.subject)).toEqual(['New', 'Old'])
  })
})

describe('DELETE /api/sessions/:id', () => {
  it('deletes the caller\'s own session', async () => {
    const { token } = await registerUser(app)
    const s = (await save(token, { subject: 'Math' })).body
    const res = await request(app).delete(`/api/sessions/${s._id}`).set(bearer(token))
    expect(res.status).toBe(200)
    expect(await StudySession.findById(s._id)).toBeNull()
  })

  it("never deletes another user's session", async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    const s = (await save(a.token, { subject: 'Math' })).body
    await request(app).delete(`/api/sessions/${s._id}`).set(bearer(b.token))
    expect(await StudySession.findById(s._id)).not.toBeNull()
  })

  // BUG: routes/sessions.js:39-40 — the result of findOneAndDelete is ignored, so deleting a session that
  // does not exist (or belongs to someone else) still answers 200 "Session deleted".
  test.failing("returns 404 when deleting another user's session", async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    const s = (await save(a.token, { subject: 'Math' })).body
    const res = await request(app).delete(`/api/sessions/${s._id}`).set(bearer(b.token))
    expect(res.status).toBe(404)
  })

  test.failing('returns 404 for an id that does not exist', async () => {
    const { token } = await registerUser(app)
    const res = await request(app).delete(`/api/sessions/${new mongoose.Types.ObjectId()}`).set(bearer(token))
    expect(res.status).toBe(404)
  })

  // BUG: routes/sessions.js:39 — a malformed id causes a CastError -> 500.
  test.failing('returns 400/404 for a malformed id', async () => {
    const { token } = await registerUser(app)
    const res = await request(app).delete('/api/sessions/not-an-id').set(bearer(token))
    expect([400, 404]).toContain(res.status)
  })
})
