const request = require('supertest')
const mongoose = require('mongoose')
const db      = require('./helpers/db')
const { buildApp } = require('./helpers/testApp')
const { registerUser, bearer } = require('./helpers/factories')
const StudyPlan    = require('../models/StudyPlan')
const StudySession = require('../models/StudySession')

let app
beforeAll(async () => { await db.connect(); app = buildApp() })
afterEach(async () => { jest.useRealTimers(); await db.clear() })
afterAll(() => db.close())

const generate = (token, body = {}) => request(app).post('/api/plans/generate').set(bearer(token)).send(body)
const firstStudySlot = (plan) => plan.slots.find(s => !s.isBreak)
const firstBreakSlot = (plan) => plan.slots.find(s => s.isBreak)

// Fake only Date so the in-memory Mongo driver keeps its real timers
const fakeDateOnly = (iso) => jest.useFakeTimers({
  now: new Date(iso),
  doNotFake: ['hrtime', 'nextTick', 'performance', 'queueMicrotask', 'setImmediate', 'clearImmediate',
              'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'],
})

describe('auth guard on /api/plans', () => {
  it.each([
    ['get', '/api/plans'],
    ['get', '/api/plans/active'],
    ['post', '/api/plans/generate'],
    ['patch', '/api/plans/x/slots/y'],
  ])('%s %s returns 401 without a token', async (method, path) => {
    expect((await request(app)[method](path)).status).toBe(401)
  })
})

describe('POST /api/plans/generate', () => {
  it('creates an active plan for the caller from their profile', async () => {
    const { token, user } = await registerUser(app, { subjects: [{ name: 'Math', priority: 'High' }] })
    const res = await generate(token)
    expect(res.status).toBe(201)
    expect(res.body.user).toBe(user._id)
    expect(res.body.isActive).toBe(true)
    expect(res.body.totalHours).toBeGreaterThan(0)
    expect(new Set(res.body.slots.filter(s => !s.isBreak).map(s => s.subject))).toEqual(new Set(['Math']))
  })

  it('uses subjects and time range from the request body when given', async () => {
    const { token } = await registerUser(app)
    const res = await generate(token, { subjects: [{ name: 'Urdu', priority: 'Low' }], studyStartTime: '06:00', studyEndTime: '07:00' })
    expect(res.body.slots[0]).toMatchObject({ day: 'Monday', subject: 'Urdu', startTime: '06:00' })
  })

  it('deactivates the previous plan so only one is active', async () => {
    const { token, user } = await registerUser(app)
    const first  = await generate(token)
    const second = await generate(token)
    const plans = await StudyPlan.find({ user: user._id })
    expect(plans).toHaveLength(2)
    expect(plans.find(p => p.id === first.body._id).isActive).toBe(false)
    expect(plans.find(p => p.id === second.body._id).isActive).toBe(true)
  })

  it("does not deactivate another user's plan", async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    const bPlan = await generate(b.token)
    await generate(a.token)
    expect((await StudyPlan.findById(bPlan.body._id)).isActive).toBe(true)
  })

  it('sets weekStart to Monday 00:00 of the current week (mid-week)', async () => {
    const { token } = await registerUser(app)
    fakeDateOnly('2026-12-09T10:00:00') // Wednesday
    const res = await generate(token)
    const ws = new Date(res.body.weekStart)
    expect(ws.getDay()).toBe(1)
    expect(ws.getDate()).toBe(7)
    expect(ws.getHours()).toBe(0)
  })

  // BUG: routes/plans.js:34 — `today.getDate() - today.getDay() + 1` treats Sunday as day 0, so a plan
  // generated on Sunday gets weekStart = the NEXT day (Monday 2026-12-07) instead of the Monday that
  // started the current week (2026-11-30). Plans are sorted by weekStart, so this also skews ordering.
  test.failing('sets weekStart to the Monday of the current week when generated on a Sunday', async () => {
    const { token } = await registerUser(app)
    fakeDateOnly('2026-12-06T10:00:00') // Sunday
    const res = await generate(token)
    const ws = new Date(res.body.weekStart)
    expect(ws.getDate()).toBe(30)
    expect(ws.getMonth()).toBe(10) // November
  })

  // BUG: routes/plans.js:40-44 — body overrides are not validated; studyStartTime "abc" produces slots with
  // "NaN:NaN" times and still returns 201.
  test.failing('returns 400 for an invalid studyStartTime override', async () => {
    const { token } = await registerUser(app)
    const res = await generate(token, { studyStartTime: 'abc' })
    expect(res.status).toBe(400)
  })
})

describe('GET /api/plans and /api/plans/active', () => {
  it('returns only the caller\'s plans, newest weekStart first', async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    await StudyPlan.create({ user: a.user._id, weekStart: new Date('2026-01-05'), slots: [], isActive: false })
    await StudyPlan.create({ user: a.user._id, weekStart: new Date('2026-02-02'), slots: [] })
    await StudyPlan.create({ user: b.user._id, weekStart: new Date('2026-03-02'), slots: [] })
    const res = await request(app).get('/api/plans').set(bearer(a.token))
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(res.body.every(p => p.user === a.user._id)).toBe(true)
    expect(res.body[0].weekStart).toBe(new Date('2026-02-02').toISOString())
  })

  it('returns the caller\'s active plan', async () => {
    const { token } = await registerUser(app)
    const created = await generate(token)
    const res = await request(app).get('/api/plans/active').set(bearer(token))
    expect(res.status).toBe(200)
    expect(res.body._id).toBe(created.body._id)
  })

  it('returns null when the caller has no active plan, even if another user has one', async () => {
    const a = await registerUser(app)
    const b = await registerUser(app)
    await generate(b.token)
    const res = await request(app).get('/api/plans/active').set(bearer(a.token))
    expect(res.status).toBe(200)
    expect(res.body).toBeNull()
  })
})

describe('PATCH /api/plans/:planId/slots/:slotId', () => {
  const patch = (token, planId, slotId, body) =>
    request(app).patch(`/api/plans/${planId}/slots/${slotId}`).set(bearer(token)).send(body)

  async function setup() {
    const owner = await registerUser(app, { subjects: [{ name: 'Math', priority: 'High' }] })
    const plan  = (await generate(owner.token)).body
    return { owner, plan, slot: firstStudySlot(plan) }
  }

  it('refuses to mark a study slot complete without a completed session today (403)', async () => {
    const { owner, plan, slot } = await setup()
    const res = await patch(owner.token, plan._id, slot._id, { completed: true })
    expect(res.status).toBe(403)
    expect(res.body.requiresSession).toBe(true)
    expect((await StudyPlan.findById(plan._id)).slots.id(slot._id).completed).toBe(false)
  })

  it('marks a study slot complete once a session for that subject exists today', async () => {
    const { owner, plan, slot } = await setup()
    await StudySession.create({ user: owner.user._id, subject: 'Math', completed: true, date: new Date() })
    const res = await patch(owner.token, plan._id, slot._id, { completed: true })
    expect(res.status).toBe(200)
    expect(res.body.slots.find(s => s._id === slot._id).completed).toBe(true)
  })

  it("does not accept another user's session as proof", async () => {
    const { owner, plan, slot } = await setup()
    const other = await registerUser(app)
    await StudySession.create({ user: other.user._id, subject: 'Math', completed: true, date: new Date() })
    expect((await patch(owner.token, plan._id, slot._id, { completed: true })).status).toBe(403)
  })

  it('does not accept a session from yesterday', async () => {
    const { owner, plan, slot } = await setup()
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
    await StudySession.create({ user: owner.user._id, subject: 'Math', completed: true, date: yesterday })
    expect((await patch(owner.token, plan._id, slot._id, { completed: true })).status).toBe(403)
  })

  it('lets a break slot be toggled without a session', async () => {
    const owner = await registerUser(app, { subjects: [{ name: 'Math', priority: 'High' }] })
    const plan  = (await generate(owner.token)).body
    const brk   = firstBreakSlot(plan)
    const res = await patch(owner.token, plan._id, brk._id, {})
    expect(res.status).toBe(200)
    expect(res.body.slots.find(s => s._id === brk._id).completed).toBe(true)
  })

  it('allows un-marking a completed slot without a session', async () => {
    const { owner, plan, slot } = await setup()
    await StudyPlan.updateOne({ _id: plan._id, 'slots._id': slot._id }, { $set: { 'slots.$.completed': true } })
    const res = await patch(owner.token, plan._id, slot._id, { completed: false })
    expect(res.status).toBe(200)
    expect(res.body.slots.find(s => s._id === slot._id).completed).toBe(false)
  })

  it("returns 404 and changes nothing when user B patches user A's plan", async () => {
    const { owner, plan, slot } = await setup()
    const intruder = await registerUser(app)
    await StudySession.create({ user: intruder.user._id, subject: 'Math', completed: true, date: new Date() })
    const res = await patch(intruder.token, plan._id, slot._id, { completed: true })
    expect(res.status).toBe(404)
    expect((await StudyPlan.findById(plan._id)).slots.id(slot._id).completed).toBe(false)
    expect(owner).toBeDefined()
  })

  it('returns 404 for an unknown slot id', async () => {
    const { owner, plan } = await setup()
    const res = await patch(owner.token, plan._id, new mongoose.Types.ObjectId(), { completed: true })
    expect(res.status).toBe(404)
    expect(res.body.message).toBe('Slot not found')
  })

  // BUG: routes/plans.js:57 — a malformed planId throws a Mongoose CastError that the catch turns into 500.
  test.failing('returns 404 (or 400) for a malformed planId', async () => {
    const { owner, slot } = await setup()
    const res = await patch(owner.token, 'not-an-id', slot._id, { completed: true })
    expect([400, 404]).toContain(res.status)
  })

  // BUG: routes/plans.js:63,84 — the session check only runs when `completed === true` (strict), but the
  // assignment uses `req.body.completed ?? ...` and Mongoose casts "true"/1 to true. Sending
  // { completed: "true" } skips the session requirement and marks the slot done.
  test.failing('does not let a string "true" bypass the session requirement', async () => {
    const { owner, plan, slot } = await setup()
    const res = await patch(owner.token, plan._id, slot._id, { completed: 'true' })
    expect(res.status).not.toBe(200)
    expect((await StudyPlan.findById(plan._id)).slots.id(slot._id).completed).toBe(false)
  })
})
