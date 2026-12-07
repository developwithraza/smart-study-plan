import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { ThemeProvider } from '../context/ThemeContext'
import GuideArticle from './GuideArticle'
import { guides } from '../data/guides'

const renderAt = (path) => render(
  <HelmetProvider>
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/guides/:slug" element={<GuideArticle />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  </HelmetProvider>
)

describe('GuideArticle', () => {
  const guide = guides[0]

  it('renders the guide title and every section heading', () => {
    renderAt(`/guides/${guide.slug}`)
    expect(screen.getByRole('heading', { level: 1, name: guide.title })).toBeInTheDocument()
    for (const sec of guide.sections) {
      expect(screen.getByRole('heading', { level: 2, name: sec.heading })).toBeInTheDocument()
    }
  })

  it('links to up to three other guides, never itself', () => {
    renderAt(`/guides/${guide.slug}`)
    const related = screen.getByRole('complementary')
    const links = related.querySelectorAll('a')
    expect(links.length).toBe(Math.min(3, guides.length - 1))
    for (const a of links) expect(a.getAttribute('href')).not.toBe(`/guides/${guide.slug}`)
  })

  it('shows the NotFound page for an unknown slug', () => {
    renderAt('/guides/does-not-exist')
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
  })
})

describe('guides data', () => {
  it('has unique slugs', () => {
    const slugs = guides.map(g => g.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('every guide has the fields GuideArticle renders', () => {
    for (const g of guides) {
      expect(g).toEqual(expect.objectContaining({
        slug: expect.stringMatching(/^[a-z0-9-]+$/), title: expect.any(String), description: expect.any(String),
        category: expect.any(String), readMinutes: expect.any(Number), updated: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }))
      expect(g.sections.length).toBeGreaterThan(0)
      for (const s of g.sections) expect(Array.isArray(s.paragraphs)).toBe(true)
    }
  })
})
