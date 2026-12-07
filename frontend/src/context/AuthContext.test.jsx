import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from './AuthContext'
// getProfile delegates to a swappable implementation. A rejected promise returned from a vi.fn spy is
// reported by this vitest version as an unhandled rejection (the spy's result tracking), so the failure
// case uses a plain function instead.
const api = vi.hoisted(() => ({ impl: null, calls: 0 }))
vi.mock('../api/api', () => ({ getProfile: (...args) => { api.calls++; return api.impl(...args) } }))

function Probe() {
  const { user, loading, storeLogin, logout } = useAuth()
  return (
    <div>
      <p>{loading ? 'loading' : 'ready'}</p>
      <p>user: {user ? user.name : 'none'}</p>
      <button onClick={() => storeLogin('tok-123', { _id: 'u1', name: 'Asha' })}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  )
}

const renderAuth = () => render(<AuthProvider><Probe /></AuthProvider>)
const flush = () => act(async () => {})

describe('AuthContext', () => {
  beforeEach(() => { api.calls = 0; api.impl = () => Promise.resolve({ data: null }) })

  it('finishes loading without calling the API when there is no token', async () => {
    renderAuth()
    await flush()
    expect(screen.getByText('ready')).toBeInTheDocument()
    expect(screen.getByText('user: none')).toBeInTheDocument()
    expect(api.calls).toBe(0)
  })

  it('loads the profile when a token is stored', async () => {
    localStorage.setItem('token', 'saved')
    api.impl = () => Promise.resolve({ data: { _id: 'u1', name: 'Ravi' } })
    renderAuth()
    expect(screen.getByText('loading')).toBeInTheDocument()
    expect(await screen.findByText('user: Ravi')).toBeInTheDocument()
    expect(screen.getByText('ready')).toBeInTheDocument()
  })

  it('clears the stored token when the profile request fails', async () => {
    localStorage.setItem('token', 'expired')
    api.impl = () => Promise.reject(new Error('401'))
    renderAuth()
    await flush()
    await flush()
    expect(screen.getByText('ready')).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBeNull()
    expect(screen.getByText('user: none')).toBeInTheDocument()
  })

  it('storeLogin saves the token and sets the user', async () => {
    renderAuth()
    await flush()
    await userEvent.click(screen.getByRole('button', { name: 'login' }))
    expect(localStorage.getItem('token')).toBe('tok-123')
    expect(screen.getByText('user: Asha')).toBeInTheDocument()
  })

  it('logout removes the token and the user', async () => {
    renderAuth()
    await flush()
    await userEvent.click(screen.getByRole('button', { name: 'login' }))
    await userEvent.click(screen.getByRole('button', { name: 'logout' }))
    expect(localStorage.getItem('token')).toBeNull()
    expect(screen.getByText('user: none')).toBeInTheDocument()
  })

  // BUG: src/context/AuthContext.jsx:27 (and :16) — logout uses localStorage.clear(), which also wipes the
  // visitor's cookie-consent choice ('cookieConsent') and theme ('theme'). After logging out the cookie
  // banner reappears and the theme resets. Only 'token' should be removed.
  it.fails('logout keeps the cookie consent choice and theme preference', async () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ ads: false, date: '2026-12-01T00:00:00.000Z' }))
    localStorage.setItem('theme', 'dark')
    renderAuth()
    await flush()
    await userEvent.click(screen.getByRole('button', { name: 'login' }))
    await userEvent.click(screen.getByRole('button', { name: 'logout' }))
    expect(localStorage.getItem('cookieConsent')).not.toBeNull()
    expect(localStorage.getItem('theme')).toBe('dark')
  })
})
