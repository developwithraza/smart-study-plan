import { useEffect } from 'react'

const BASE = 'Smart Study'

export default function SEO({ title, description, keywords, canonical }) {
  useEffect(() => {
    document.title = title ? `${title}` : `${BASE} – Study Planner`

    const setMeta = (name, content, prop = false) => {
      const sel = prop ? `meta[property="${name}"]` : `meta[name="${name}"]`
      let el = document.querySelector(sel)
      if (!el) {
        el = document.createElement('meta')
        prop ? el.setAttribute('property', name) : el.setAttribute('name', name)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    if (description) {
      setMeta('description', description)
      setMeta('og:description', description, true)
      setMeta('twitter:description', description)
    }
    if (title) {
      setMeta('og:title', title, true)
      setMeta('twitter:title', title)
    }
    if (keywords) setMeta('keywords', keywords)

    // Update canonical link
    const url = canonical || window.location.href
    let link = document.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', url)
    setMeta('og:url', url, true)
  }, [title, description, keywords, canonical])

  return null
}
