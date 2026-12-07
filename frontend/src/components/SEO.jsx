import { Helmet } from 'react-helmet-async'

const SITE_URL = 'https://razasmartstudy.in'
// og-image.png did not exist (it fell through to index.html); use a real asset
const OG_IMAGE = `${SITE_URL}/logo.png`

export default function SEO({ title, description, keywords, canonical, noindex = false }) {
  return (
    <Helmet>
      <title>{title || 'Smart Study – Study Planner'}</title>
      <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'} />
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      {!noindex && <link rel="canonical" href={canonical || `${SITE_URL}/`} />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Smart Study" />
      <meta property="og:image" content={OG_IMAGE} />
      {title && <meta property="og:title" content={title} />}
      {description && <meta property="og:description" content={description} />}
      {canonical && <meta property="og:url" content={canonical} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={OG_IMAGE} />
      {title && <meta name="twitter:title" content={title} />}
      {description && <meta name="twitter:description" content={description} />}
    </Helmet>
  )
}
