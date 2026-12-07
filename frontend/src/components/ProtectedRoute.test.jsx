import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import { useAuth } from '../context/AuthContext'

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }))

const renderAt = () => render(
  <MemoryRouter initialEntries={['/dashboard']}>
    <Routes>
      <Route path="/login" element={<p>Login page</p>} />
      <Route path="/dashboard" element={<ProtectedRoute><p>Secret dashboard</p></ProtectedRoute>} />
    </Routes>
  </MemoryRouter>
)

describe('ProtectedRoute', () => {
  it('redirects to /login when logged out', () => {
    vi.mocked(useAuth).mockReturnValue({ user: null, loading: false })
    renderAt()
    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Secret dashboard')).not.toBeInTheDocument()
  })

  it('renders the page for a logged-in user', () => {
    vi.mocked(useAuth).mockReturnValue({ user: { _id: 'u1' }, loading: false })
    renderAt()
    expect(screen.getByText('Secret dashboard')).toBeInTheDocument()
  })

  it('shows neither the page nor the login screen while auth is loading', () => {
    vi.mocked(useAuth).mockReturnValue({ user: null, loading: true })
    renderAt()
    expect(screen.queryByText('Secret dashboard')).not.toBeInTheDocument()
    expect(screen.queryByText('Login page')).not.toBeInTheDocument()
  })
})
