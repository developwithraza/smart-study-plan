const request = require('supertest')
const jwt     = require('jsonwebtoken')
const db      = require('./helpers/db')
const { buildApp } = require('./helpers/testApp')
const { registerUser, bearer } = require('./helpers/factories')
const User    = require('../models/User')

let app
beforeAll(async () => { await db.connect(); app = buildApp() })
afterEach(() => db.clear())
afterAll(() => db.close())

const valid = { name: '  Asha  ', email: '  Asha@Example.COM ', password: 'secret123' }

describe('POST /api/auth/register', () => {
  it('creates a user and returns 201 with token and user (no password)', async () => {
    const res = await request(app).post('/api/auth/register').send(valid)
    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(typeof res.body.token).toBe('string')
    expect(res.body.user).toMatchObject({ name: 'Asha', email: 'asha@example.com', board: 'Bihar Board', class: '12' })
    expect(res.body.user.password).toBeUndefined()
  })

  it('issues a JWT for the new user id that expires in 7 days', async () => {
    const res = await request(app).post('/api/auth/register').send(valid)
    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET)
    expect(decoded.id).toBe(res.body.user._id)
    expect(decoded.exp - decoded.iat).toBe(7 * 24 * 3600)
  })

  it('stores a bcrypt hash, not the plain password', async () => {
    await request(app).post('/api/auth/register').send(valid)
    const user = await User.findOne({ email: 'asha@example.com' })
    expect(user.password).not.toBe('secret123')
    await expect(user.matchPassword('secret123')).resolves.toBe(true)
  })

  it.each(['name', 'email', 'password'])('returns 400 when %s is missing', async (field) => {
    const body = { ...valid }
    delete body[field]
    const res = await request(app).post('/api/auth/register').send(body)
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('returns 409 for an email that is already registered (case-insensitive)', async () => {
    await request(app).post('/api/auth/register').send(valid)
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'ASHA@example.com' })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ success: false, message: 'Email already registered' })
  })

  it('saves optional profile fields', async () => {
    const res = await request(app).post('/api/auth/register').send({
      ...valid, studyStartTime: '06:00', studyEndTime: '09:00',
      subjects: [{ name: 'Math', priority: 'High' }],
    })
    expect(res.body.user.studyStartTime).toBe('06:00')
    expect(res.body.user.subjects[0]).toMatchObject({ name: 'Math', priority: 'High', dailyMinutes: 60 })
  })

  // BUG: routes/auth.js:22-40 — a Mongoose validation error (e.g. examType not in enum) is swallowed by
  // .catch(() => null) and reported as 500 "Failed to create user" instead of a 400 validation error.
  test.failing('returns 400 for an invalid examType', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, examType: 'olympiad' })
    expect(res.status).toBe(400)
  })

  // BUG: routes/auth.js:16 — email.trim() throws TypeError when email is not a string (e.g. a number or
  // object in JSON). Express 5 forwards it to the global handler -> 500 with the raw error message.
  test.failing('returns 400 when email is not a string', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: 12345 })
    expect(res.status).toBe(400)
  })

  // BUG: routes/auth.js:13 — no password strength or email format check: a 1-character password and
  // "not-an-email" are accepted.
  test.failing('rejects a malformed email address', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'not-an-email' })
    expect(res.status).toBe(400)
  })
})

describe('POST /api/auth/login', () => {
  beforeEach(() => request(app).post('/api/auth/register').send(valid))

  it('logs in with correct credentials (email case-insensitive)', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: ' ASHA@example.com', password: 'secret123' })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.token).toBeTruthy()
    expect(res.body.user.email).toBe('asha@example.com')
    expect(res.body.user.password).toBeUndefined()
  })

  it('returns 401 for a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'asha@example.com', password: 'nope' })
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ success: false, message: 'Invalid credentials' })
  })

  it('returns the same 401 for an unknown email (no user enumeration)', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ghost@example.com', password: 'secret123' })
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ success: false, message: 'Invalid credentials' })
  })

  it('returns 400 when email or password is missing', async () => {
    expect((await request(app).post('/api/auth/login').send({ email: 'asha@example.com' })).status).toBe(400)
    expect((await request(app).post('/api/auth/login').send({ password: 'x' })).status).toBe(400)
  })

  it('returns a token that works on a protected route', async () => {
    const login = await request(app).post('/api/auth/login').send(valid)
    const res = await request(app).get('/api/user/profile').set(bearer(login.body.token))
    expect(res.status).toBe(200)
    expect(res.body.email).toBe('asha@example.com')
  })
})

describe('/api/user/profile', () => {
  it('GET returns 401 without a token', async () => {
    expect((await request(app).get('/api/user/profile')).status).toBe(401)
  })

  it('GET returns the current user without the password', async () => {
    const { token } = await registerUser(app, { name: 'Ravi' })
    const res = await request(app).get('/api/user/profile').set(bearer(token))
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Ravi')
    expect(res.body.password).toBeUndefined()
  })

  it('PUT updates allowed fields and returns the updated user without password', async () => {
    const { token } = await registerUser(app)
    const res = await request(app).put('/api/user/profile').set(bearer(token))
      .send({ name: 'New Name', studyStartTime: '07:00', subjects: [{ name: 'Physics', priority: 'Low' }] })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('New Name')
    expect(res.body.studyStartTime).toBe('07:00')
    expect(res.body.subjects[0].name).toBe('Physics')
    expect(res.body.password).toBeUndefined()
  })

  it('PUT with a partial body keeps fields that were not sent', async () => {
    const { token } = await registerUser(app, { name: 'Keep Me' })
    const res = await request(app).put('/api/user/profile').set(bearer(token)).send({ studyEndTime: '18:00' })
    expect(res.body.name).toBe('Keep Me')
    expect(res.body.studyEndTime).toBe('18:00')
  })

  it('PUT cannot change email or password', async () => {
    const { token, user } = await registerUser(app)
    await request(app).put('/api/user/profile').set(bearer(token)).send({ email: 'hijack@example.com', password: 'x' })
    const fresh = await User.findById(user._id)
    expect(fresh.email).toBe(user.email)
    await expect(fresh.matchPassword('secret123')).resolves.toBe(true)
  })

  it('PUT only updates the caller, not another user', async () => {
    const a = await registerUser(app, { name: 'A' })
    const b = await registerUser(app, { name: 'B' })
    await request(app).put('/api/user/profile').set(bearer(a.token)).send({ name: 'A2', _id: b.user._id })
    expect((await User.findById(b.user._id)).name).toBe('B')
  })

  // BUG: routes/user.js:12-19 — validation errors (e.g. empty name, which is required) are returned as 500.
  test.failing('PUT returns 400 for an empty name', async () => {
    const { token } = await registerUser(app)
    const res = await request(app).put('/api/user/profile').set(bearer(token)).send({ name: '' })
    expect(res.status).toBe(400)
  })

  // BUG: routes/user.js:10-16 — no format check on times; "25:99" is saved and later breaks plan generation.
  test.failing('PUT rejects an invalid studyStartTime', async () => {
    const { token } = await registerUser(app)
    const res = await request(app).put('/api/user/profile').set(bearer(token)).send({ studyStartTime: '25:99' })
    expect(res.status).toBe(400)
  })
})

describe('app', () => {
  it('returns JSON 404 for an unknown route', async () => {
    const res = await request(app).get('/api/nope')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ success: false, message: 'Route not found: GET /api/nope' })
  })
})
