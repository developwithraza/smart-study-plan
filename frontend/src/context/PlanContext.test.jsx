import { render, screen, act } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'
import { PlanProvider, usePlan } from './PlanContext'
import { getActivePlan, getProfile } from '../api/api'

vi.mock('../api/api', () => ({ getActivePlan: vi.fn(), getProfile: vi.fn() }))

// Monday 7 Dec 2026
const at = (h, m) => new Date(2026, 11, 7, h, m, 0)

const slot = (subject, startTime, endTime, extra = {}) =>
  ({ _id: `${subject}-${startTime}`, day: 'Monday', subject, startTime, endTime, isBreak: false, completed: false, ...extra })

const plan = {
  _id: 'p1',
  slots: [
    slot('Math', '08:00', '08:50'),
    { _id: 'b1', day: 'Monday', subject: 'Break', startTime: '08:50', endTime: '09:00', isBreak: true, completed: false },
    slot('Physics', '09:00', '09:50'),
    slot('Chemistry', '10:00', '10:50'),
    slot('Biology', '11:00', '11:50', { completed: true }),
    slot('Tuesday-only', '09:00', '09:50', { day: 'Tuesday' }),
  ],
}

let ctx, auth
function Probe() {
  ctx = usePlan()
  auth = useAuth()
  return <p>{ctx.loading ? 'loading' : 'ready'}</p>
}

const flush = () => act(async () => {})
async function renderPlan() {
  render(<AuthProvider><PlanProvider><Probe /></PlanProvider></AuthProvider>)
  await flush()
  await flush()
}
const statusOf = (subject) => ctx.todaySlots.find(s => s.subject === subject)?.status

describe('PlanContext', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.mocked(getActivePlan).mockReset().mockResolvedValue({ data: plan })
    vi.mocked(getProfile).mockReset().mockResolvedValue({ data: { _id: 'u1', name: 'Asha' } })
    localStorage.setItem('token', 'tok')
  })
  afterEach(() => vi.useRealTimers())

  it("lists only today's non-break slots", async () => {
    vi.setSystemTime(at(9, 30))
    await renderPlan()
    expect(ctx.todaySlots.map(s => s.subject)).toEqual(['Math', 'Physics', 'Chemistry', 'Biology'])
  })

  it('marks slots completed / missed / active / upcoming at 09:30', async () => {
    vi.setSystemTime(at(9, 30))
    await renderPlan()
    expect(statusOf('Math')).toBe('missed')
    expect(statusOf('Physics')).toBe('active')
    expect(statusOf('Chemistry')).toBe('upcoming')
    expect(statusOf('Biology')).toBe('completed')
    expect(ctx.missedSubjects).toEqual(['Math'])
    expect(ctx.activeSlot.subject).toBe('Physics')
    expect(ctx.nextSlot.subject).toBe('Chemistry')
    expect(ctx.completedToday.map(s => s.subject)).toEqual(['Biology'])
  })

  it('marks a slot missed exactly at its end time', async () => {
    vi.setSystemTime(at(8, 50))
    await renderPlan()
    expect(statusOf('Math')).toBe('missed')
  })

  it('marks a slot active exactly at its start time', async () => {
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    expect(statusOf('Physics')).toBe('active')
  })

  it('counts down to the end of the active slot', async () => {
    vi.setSystemTime(at(9, 30))
    await renderPlan()
    expect(ctx.countdownTarget).toBe(9 * 60 + 50)
  })

  it('counts down to the start of the next slot when none is active', async () => {
    vi.setSystemTime(at(9, 55))
    await renderPlan()
    expect(ctx.activeSlot).toBeUndefined()
    expect(ctx.countdownTarget).toBe(10 * 60)
  })

  it('has no countdown target after the last slot', async () => {
    vi.setSystemTime(at(20, 0))
    await renderPlan()
    expect(ctx.countdownTarget).toBeNull()
  })

  it('updates statuses as time passes (30s tick)', async () => {
    vi.setSystemTime(at(9, 49))
    await renderPlan()
    expect(statusOf('Physics')).toBe('active')
    await act(async () => { vi.advanceTimersByTime(60_000) })
    expect(statusOf('Physics')).toBe('missed')
  })

  it('does not fetch a plan when logged out', async () => {
    localStorage.clear()
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    expect(getActivePlan).not.toHaveBeenCalled()
    expect(ctx.plan).toBeNull()
    expect(screen.getByText('ready')).toBeInTheDocument()
  })

  it('fetches once on mount when logged in', async () => {
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    expect(getActivePlan).toHaveBeenCalledTimes(1)
    expect(ctx.plan).toEqual(plan)
  })

  it('refetches on login', async () => {
    localStorage.clear()
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    await act(async () => auth.storeLogin('new-token', { _id: 'u2', name: 'Ravi' }))
    await flush()
    expect(getActivePlan).toHaveBeenCalledTimes(1)
    expect(ctx.plan).toEqual(plan)
  })

  it('clears the plan on logout', async () => {
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    await act(async () => auth.logout())
    await flush()
    expect(ctx.plan).toBeNull()
    expect(ctx.todaySlots).toEqual([])
  })

  it('handles a null plan (user has not generated one yet)', async () => {
    vi.mocked(getActivePlan).mockResolvedValue({ data: null })
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    expect(ctx.todaySlots).toEqual([])
    expect(ctx.countdownTarget).toBeNull()
  })

  it('keeps working when the plan request fails', async () => {
    vi.mocked(getActivePlan).mockRejectedValue(new Error('network'))
    vi.setSystemTime(at(9, 0))
    await renderPlan()
    expect(ctx.plan).toBeNull()
    expect(ctx.loading).toBe(false)
  })
})
