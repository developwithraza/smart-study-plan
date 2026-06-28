import { useEffect } from 'react'

const BASE = 'StudyPlan – Bihar Board'

export default function SEO({ title, description, keywords }) {
  useEffect(() => {
    // Title
    document.title = title ? `${title} | ${BASE}` : `${BASE} Smart Study Planner`

    // Description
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
      setMeta('og:title', `${title} | ${BASE}`, true)
      setMeta('twitter:title', `${title} | ${BASE}`)
    }
    if (keywords) setMeta('keywords', keywords)
  }, [title, description, keywords])

  return null
}
