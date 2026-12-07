import { Link, useParams } from 'react-router-dom'
import LandingNavbar from '../components/LandingNavbar'
import SiteFooter from '../components/SiteFooter'
import SEO from '../components/SEO'
import NotFound from './NotFound'
import { guides, getGuide } from '../data/guides'

function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function GuideArticle() {
  const { slug } = useParams()
  const guide = getGuide(slug)
  if (!guide) return <NotFound />

  const related = guides.filter(g => g.slug !== guide.slug).slice(0, 3)
  const url = `https://razasmartstudy.in/guides/${guide.slug}`

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen flex flex-col transition-colors duration-200">
      <SEO title={`${guide.title} – Smart Study`} description={guide.description} canonical={url} />
      <LandingNavbar />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-28 pb-12">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/guides" className="hover:underline">Study Guides</Link>
        </nav>

        <article>
          <header className="mb-8">
            <p className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide">
              {guide.category} · {guide.readMinutes} min read
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mt-2 leading-tight">{guide.title}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-3 text-lg">{guide.description}</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-3">
              By the Smart Study team · Updated <time dateTime={guide.updated}>{formatDate(guide.updated)}</time>
            </p>
          </header>

          <div className="space-y-8">
            {guide.sections.map(sec => (
              <section key={sec.heading}>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-3">{sec.heading}</h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i} className="text-gray-700 dark:text-gray-300 leading-relaxed mb-3">{p}</p>
                ))}
                {sec.list && (
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                    {sec.list.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>

        <div className="mt-12 bg-indigo-50 dark:bg-gray-800 border border-indigo-100 dark:border-gray-700 rounded-2xl p-6 text-center">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">Put this into practice</h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 mb-4">
            Create a free account and generate your personalised weekly study plan in seconds.
          </p>
          <Link to="/register" className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-xl transition">
            Create my study plan
          </Link>
        </div>

        <aside className="mt-12">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">More study guides</h2>
          <ul className="space-y-3">
            {related.map(g => (
              <li key={g.slug}>
                <Link to={`/guides/${g.slug}`} className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">{g.title}</Link>
                <p className="text-sm text-gray-500 dark:text-gray-400">{g.description}</p>
              </li>
            ))}
          </ul>
        </aside>
      </main>

      <SiteFooter />
    </div>
  )
}
