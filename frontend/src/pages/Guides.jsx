import { Link } from 'react-router-dom'
import LandingNavbar from '../components/LandingNavbar'
import SiteFooter from '../components/SiteFooter'
import SEO from '../components/SEO'
import { guides } from '../data/guides'

export default function Guides() {
  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen flex flex-col transition-colors duration-200">
      <SEO
        title="Free Study Guides – Smart Study"
        description="Free, practical study guides for Board, JEE, NEET and UPSC students: timetables, the Pomodoro technique, revision plans, active recall and more."
        canonical="https://razasmartstudy.in/guides"
      />
      <LandingNavbar />

      <header className="bg-indigo-600 dark:bg-indigo-800 pt-28 pb-12 px-4 text-center">
        <span className="text-5xl">📚</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Free Study Guides</h1>
        <p className="text-indigo-100 mt-3 max-w-xl mx-auto text-sm sm:text-base">
          Practical advice on planning, focus and revision — written for Indian students preparing for Board exams, JEE, NEET and UPSC.
        </p>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-2 gap-6">
          {guides.map(g => (
            <article key={g.slug}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:border-indigo-400 hover:shadow-md transition">
              <p className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 uppercase tracking-wide">
                {g.category} · {g.readMinutes} min read
              </p>
              <h2 className="text-lg font-bold text-gray-800 dark:text-white mt-2 mb-2">
                <Link to={`/guides/${g.slug}`} className="hover:text-indigo-600 dark:hover:text-indigo-400">{g.title}</Link>
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{g.description}</p>
              <Link to={`/guides/${g.slug}`} className="inline-block mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Read guide →
              </Link>
            </article>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
