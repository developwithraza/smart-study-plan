import { Helmet } from 'react-helmet-async'

export default function SEO({ title, description, keywords, canonical }) {
  return (
    <Helmet>
      <title>{title || 'Smart Study – Study Planner'}</title>
      <meta name="robots" content="index, follow, max-image-preview:large" />
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonical || 'https://razasmartstudy.in/'} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Smart Study" />
      <meta property="og:image" content="https://razasmartstudy.in/og-image.png" />
      {title && <meta property="og:title" content={title} />}
      {description && <meta property="og:description" content={description} />}
      {canonical && <meta property="og:url" content={canonical} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content="https://razasmartstudy.in/og-image.png" />
      {title && <meta name="twitter:title" content={title} />}
      {description && <meta name="twitter:description" content={description} />}
    </Helmet>
  )
}
