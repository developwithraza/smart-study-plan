const request = require('supertest')
const db      = require('./helpers/db')
const { buildApp } = require('./helpers/testApp')
const Contact    = require('../models/contact.models')
const Suggestion = require('../models/Suggestion')

let app
beforeAll(async () => { await db.connect(); app = buildApp() })
afterEach(() => db.clear())
afterAll(() => db.close())

const contact = { first_name: 'Asha', last_name: 'K', email: 'Asha@Example.com', phone: '9999999999', address: 'Patna' }

describe('POST /api/contact', () => {
  it('saves a contact message and returns 201', async () => {
    const res = await request(app).post('/api/contact').send(contact)
    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.email).toBe('asha@example.com')
    expect(await Contact.countDocuments()).toBe(1)
  })

  it.each(['first_name', 'last_name', 'email', 'phone'])('returns 400 when %s is missing', async (field) => {
    const body = { ...contact }
    delete body[field]
    const res = await request(app).post('/api/contact').send(body)
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })
})

describe('POST /api/suggestion', () => {
  it('saves a suggestion and returns 201', async () => {
    const res = await request(app).post('/api/suggestion').send({ name: 'Ravi', message: 'Add dark mode' })
    expect(res.status).toBe(201)
    expect(await Suggestion.countDocuments()).toBe(1)
  })

  it('returns 400 without name or message', async () => {
    expect((await request(app).post('/api/suggestion').send({ name: 'Ravi' })).status).toBe(400)
    expect((await request(app).post('/api/suggestion').send({ message: 'hi' })).status).toBe(400)
  })
})

// SECURITY BUG: routes/contact.js:19-26 and routes/suggestion.js:19-26 — GET is public, so anyone can
// download the last 100 contact messages (names, emails, phone numbers, addresses) and suggestions.
// These should require authentication (and an admin role) or be removed.
describe('GET listing endpoints', () => {
  test.failing('GET /api/contact requires authentication', async () => {
    await Contact.create(contact)
    const res = await request(app).get('/api/contact')
    expect(res.status).toBe(401)
  })

  test.failing('GET /api/suggestion requires authentication', async () => {
    await Suggestion.create({ name: 'Ravi', email: 'r@x.com', message: 'hi' })
    const res = await request(app).get('/api/suggestion')
    expect(res.status).toBe(401)
  })
})
