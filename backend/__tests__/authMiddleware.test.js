const jwt  = require('jsonwebtoken')
const User = require('../models/User')
const auth = require('../middleware/auth')

const SECRET = 'test-secret'

function mockRes() {
  const res = {}
  res.status = jest.fn(() => res)
  res.json   = jest.fn(() => res)
  return res
}

// Make User.findById(...).select(...) resolve to `result`
function stubFindById(result) {
  const select = jest.fn().mockResolvedValue(result)
  jest.spyOn(User, 'findById').mockReturnValue({ select })
  return select
}

async function run(headers) {
  const req = { headers }
  const res = mockRes()
  const next = jest.fn()
  await auth(req, res, next)
  return { req, res, next }
}

beforeEach(() => { process.env.JWT_SECRET = SECRET })
afterEach(() => jest.restoreAllMocks())

describe('auth middleware', () => {
  it('rejects a request with no Authorization header', async () => {
    const { res, next } = await run({})
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'Authorization token required' })
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects a non-Bearer scheme', async () => {
    const token = jwt.sign({ id: 'abc' }, SECRET)
    const { res, next } = await run({ authorization: `Basic ${token}` })
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects "Bearer" with no token', async () => {
    const { res, next } = await run({ authorization: 'Bearer ' })
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects a token signed with a different secret', async () => {
    const token = jwt.sign({ id: 'abc' }, 'other-secret')
    const { res, next } = await run({ authorization: `Bearer ${token}` })
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'Invalid or expired token' })
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects an expired token', async () => {
    const token = jwt.sign({ id: 'abc', exp: Math.floor(Date.now() / 1000) - 60 }, SECRET)
    const { res, next } = await run({ authorization: `Bearer ${token}` })
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'Invalid or expired token' })
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects a garbage token', async () => {
    const { res } = await run({ authorization: 'Bearer not.a.jwt' })
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('rejects a valid token for a user that no longer exists', async () => {
    stubFindById(null)
    const token = jwt.sign({ id: '64b000000000000000000001' }, SECRET)
    const { res, next } = await run({ authorization: `Bearer ${token}` })
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'User not found' })
    expect(next).not.toHaveBeenCalled()
  })

  it('sets req.user (loaded without password) and calls next for a valid token', async () => {
    const fakeUser = { _id: '64b000000000000000000001', name: 'Asha' }
    const select = stubFindById(fakeUser)
    const token = jwt.sign({ id: fakeUser._id }, SECRET)
    const { req, res, next } = await run({ authorization: `Bearer ${token}` })
    expect(User.findById).toHaveBeenCalledWith(fakeUser._id)
    expect(select).toHaveBeenCalledWith('-password')
    expect(req.user).toBe(fakeUser)
    expect(next).toHaveBeenCalledTimes(1)
    expect(res.status).not.toHaveBeenCalled()
  })

  it('returns 401 (not 500) if the user lookup throws', async () => {
    jest.spyOn(User, 'findById').mockReturnValue({ select: jest.fn().mockRejectedValue(new Error('db down')) })
    const token = jwt.sign({ id: 'abc' }, SECRET)
    const { res, next } = await run({ authorization: `Bearer ${token}` })
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })
})
