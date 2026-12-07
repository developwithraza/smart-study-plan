const mongoose     = require('mongoose')
const User         = require('../models/User')
const StudySession = require('../models/StudySession')
const StudyPlan    = require('../models/StudyPlan')
const Contact      = require('../models/contact.models')
const Suggestion   = require('../models/Suggestion')

const id = () => new mongoose.Types.ObjectId()

describe('User model', () => {
  it('hashPassword returns a bcrypt hash that is not the plain text', async () => {
    const hash = await User.hashPassword('secret123')
    expect(hash).not.toBe('secret123')
    expect(hash).toMatch(/^\$2[aby]\$10\$/)
  })

  it('hashPassword salts: the same password gives different hashes', async () => {
    expect(await User.hashPassword('x')).not.toBe(await User.hashPassword('x'))
  })

  it('matchPassword accepts the right password and rejects a wrong one', async () => {
    const user = new User({ name: 'A', email: 'a@b.c', password: await User.hashPassword('secret123') })
    await expect(user.matchPassword('secret123')).resolves.toBe(true)
    await expect(user.matchPassword('Secret123')).resolves.toBe(false)
  })

  it('applies the Bihar Board defaults', () => {
    const u = new User({ name: 'A', email: 'a@b.c', password: 'x' })
    expect(u.board).toBe('Bihar Board')
    expect(u.class).toBe('12')
    expect(u.studyStartTime).toBe('08:00')
    expect(u.studyEndTime).toBe('14:00')
    expect(u.examType).toBe('board')
  })

  it('lowercases and trims the email', () => {
    expect(new User({ name: 'A', email: '  A@B.Com ', password: 'x' }).email).toBe('a@b.com')
  })

  it('requires name, email and password', () => {
    const err = new User({}).validateSync()
    expect(Object.keys(err.errors).sort()).toEqual(['email', 'name', 'password'])
  })

  it('rejects an examType outside the enum', () => {
    const err = new User({ name: 'A', email: 'a@b.c', password: 'x', examType: 'olympiad' }).validateSync()
    expect(err.errors.examType).toBeDefined()
  })

  // No pre-save hook: saving a plain password stores it in plain text. Routes must hash manually.
  it('does not hash on save (hashing is the caller\'s job)', () => {
    expect(new User({ name: 'A', email: 'a@b.c', password: 'plain' }).password).toBe('plain')
  })
})

describe('StudySession model', () => {
  const base = () => ({ user: id(), subject: 'Math' })

  it.each([0, 55, 100])('accepts score %p', (score) => {
    expect(new StudySession({ ...base(), score }).validateSync()).toBeUndefined()
  })

  it.each([-1, 101])('rejects score %p (range 0-100)', (score) => {
    expect(new StudySession({ ...base(), score }).validateSync().errors.score).toBeDefined()
  })

  it('allows a null score (no self-assessment)', () => {
    expect(new StudySession(base()).score).toBeNull()
  })

  it('requires user and subject', () => {
    const err = new StudySession({}).validateSync()
    expect(Object.keys(err.errors).sort()).toEqual(['subject', 'user'])
  })
})

describe('StudyPlan model', () => {
  it('rejects a slot with a day that is not a full English weekday', () => {
    const plan = new StudyPlan({ user: id(), weekStart: new Date(), slots: [{ day: 'Mon', subject: 'Math' }] })
    expect(plan.validateSync().errors['slots.0.day']).toBeDefined()
  })

  it('gives each slot an _id and defaults completed/isBreak to false', () => {
    const plan = new StudyPlan({ user: id(), weekStart: new Date(), slots: [{ day: 'Monday', subject: 'Math' }] })
    expect(plan.slots[0]._id).toBeDefined()
    expect(plan.slots[0].completed).toBe(false)
    expect(plan.slots[0].isBreak).toBe(false)
    expect(plan.isActive).toBe(true)
  })
})

describe('Contact and Suggestion models', () => {
  it('Contact requires first_name, last_name, email, phone', () => {
    const err = new Contact({}).validateSync()
    expect(Object.keys(err.errors).sort()).toEqual(['email', 'first_name', 'last_name', 'phone'])
  })

  it('Suggestion requires name and message', () => {
    const err = new Suggestion({}).validateSync()
    expect(Object.keys(err.errors).sort()).toEqual(['message', 'name'])
  })
})
