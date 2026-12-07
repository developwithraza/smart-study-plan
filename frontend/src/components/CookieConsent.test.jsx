import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import CookieConsent from './CookieConsent'
import { openCookieSettings, getConsent } from '../utils/consent'

const renderBanner = () => render(<MemoryRouter><CookieConsent /></MemoryRouter>)
const dialog = () => screen.queryByRole('dialog', { name: 'Cookie consent' })

describe('CookieConsent', () => {
  beforeEach(() => { window.gtag = vi.fn() })
  afterEach(() => { delete window.gtag })

  it('shows the banner when no choice is stored', () => {
    renderBanner()
    expect(dialog()).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy-policy')
  })

  it('stays hidden when a choice is already stored', () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ ads: true, date: '2026-12-01T00:00:00.000Z' }))
    renderBanner()
    expect(dialog()).not.toBeInTheDocument()
  })

  it('"Accept all" stores ads=true, grants consent and hides the banner', async () => {
    renderBanner()
    await userEvent.click(screen.getByRole('button', { name: 'Accept all' }))
    expect(getConsent().ads).toBe(true)
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', expect.objectContaining({ ad_storage: 'granted' }))
    await waitFor(() => expect(dialog()).not.toBeInTheDocument())
  })

  it('"Reject non-essential" stores ads=false, denies consent and hides the banner', async () => {
    renderBanner()
    await userEvent.click(screen.getByRole('button', { name: 'Reject non-essential' }))
    expect(getConsent().ads).toBe(false)
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', expect.objectContaining({ ad_personalization: 'denied' }))
    await waitFor(() => expect(dialog()).not.toBeInTheDocument())
  })

  it('reopens when cookie settings are requested', async () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ ads: false, date: '2026-12-01T00:00:00.000Z' }))
    renderBanner()
    expect(dialog()).not.toBeInTheDocument()
    act(() => openCookieSettings())
    expect(dialog()).toBeInTheDocument()
  })
})
