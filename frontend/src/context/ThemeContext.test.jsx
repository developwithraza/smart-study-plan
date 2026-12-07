import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, useTheme } from './ThemeContext'

function Probe() {
  const { dark, toggle } = useTheme()
  return <button onClick={toggle}>{dark ? 'dark' : 'light'}</button>
}

const renderTheme = () => render(<ThemeProvider><Probe /></ThemeProvider>)

describe('ThemeContext', () => {
  let matchMediaSpy
  beforeEach(() => {
    document.documentElement.classList.remove('dark')
    matchMediaSpy = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: false })
  })
  afterEach(() => matchMediaSpy.mockRestore())

  it('starts light when nothing is saved and the OS prefers light', () => {
    renderTheme()
    expect(screen.getByRole('button')).toHaveTextContent('light')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('follows the OS dark preference when nothing is saved', () => {
    matchMediaSpy.mockReturnValue({ matches: true })
    renderTheme()
    expect(screen.getByRole('button')).toHaveTextContent('dark')
    expect(document.documentElement).toHaveClass('dark')
  })

  it('a saved preference wins over the OS preference', () => {
    matchMediaSpy.mockReturnValue({ matches: true })
    localStorage.setItem('theme', 'light')
    renderTheme()
    expect(screen.getByRole('button')).toHaveTextContent('light')
  })

  it('toggle switches the class on <html> and persists the choice', async () => {
    renderTheme()
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveTextContent('dark')
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    await userEvent.click(screen.getByRole('button'))
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
