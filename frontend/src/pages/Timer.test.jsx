import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Timer from './Timer'
import { usePlan } from '../context/PlanContext'

vi.mock('../api/api', () => ({ saveSession: vi.fn() }))
vi.mock('canvas-confetti', () => ({ default: vi.fn() }))
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { _id: 'u1', subjects: [{ name: 'Math' }, { name: 'Physics' }, { name: 'Hindi' }] } }),
}))
vi.mock('../context/PlanContext', () => ({ usePlan: vi.fn() }))

const slot = (subject, startTime, endTime, status) =>
  ({ _id: subject, day: 'Monday', subject, startTime, endTime, duration: 50, isBreak: false, completed: status === 'completed', status })

function setPlan(todaySlots) {
  const missedSubjects = [...new Set(todaySlots.filter(s => s.status === 'missed').map(s => s.subject))]
  vi.mocked(usePlan).mockReturnValue({
    todaySlots, missedSubjects, activeSlot: todaySlots.find(s => s.status === 'active'), refresh: vi.fn(),
  })
}

const renderTimer = () => render(<HelmetProvider><MemoryRouter><Timer /></MemoryRouter></HelmetProvider>)
const subjectButton = (name) => screen.getByRole('button', { name: new RegExp(`^${name}`) })

describe('Timer subject picker', () => {
  beforeEach(() => setPlan([
    slot('Math', '08:00', '08:50', 'missed'),
    slot('Physics', '09:00', '09:50', 'active'),
  ]))

  it('disables a subject whose planned time has passed', () => {
    renderTimer()
    expect(subjectButton('Math')).toBeDisabled()
    expect(subjectButton('Math')).toHaveAttribute('title', 'Missed: 08:00–08:50 has passed')
  })

  it('keeps the active subject and unplanned profile subjects selectable', () => {
    renderTimer()
    expect(subjectButton('Physics')).toBeEnabled()
    expect(subjectButton('Hindi')).toBeEnabled()
  })

  it('enables Start only after a subject is chosen', async () => {
    renderTimer()
    const start = screen.getByRole('button', { name: /▶ Start/ })
    expect(start).toBeDisabled()
    await userEvent.click(subjectButton('Physics'))
    expect(start).toBeEnabled()
  })
})
