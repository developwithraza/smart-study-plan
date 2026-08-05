import { Helmet } from 'react-helmet-async'

export default function SEO({ title, description, keywords, canonical }) {
  return (
    <Helmet>
      <title>{title || 'Smart Study – Study Planner'}</title>
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonical || 'https://razasmartstudy.in/'} />
      {title && <meta property="og:title" content={title} />}
      {description && <meta property="og:description" content={description} />}
      {canonical && <meta property="og:url" content={canonical} />}
      {title && <meta name="twitter:title" content={title} />}
      {description && <meta name="twitter:description" content={description} />}
    </Helmet>
  )
}
