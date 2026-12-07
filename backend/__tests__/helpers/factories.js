const request = require('supertest')

let counter = 0

// Registers a user through the real endpoint and returns { token, user }
async function registerUser(app, overrides = {}) {
  counter++
  const res = await request(app).post('/api/auth/register').send({
    name: `User ${counter}`,
    email: `user${counter}@example.com`,
    password: 'secret123',
    ...overrides,
  })
  if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`)
  return { token: res.body.token, user: res.body.user }
}

const bearer = (token) => ({ Authorization: `Bearer ${token}` })

module.exports = { registerUser, bearer }
