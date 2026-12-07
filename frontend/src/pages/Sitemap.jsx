import { Link } from 'react-router-dom'
import LandingNavbar from '../components/LandingNavbar'
import SiteFooter from '../components/SiteFooter'
import SEO from '../components/SEO'
import { guides } from '../data/guides'

// Human-readable sitemap (the XML one for search engines is generated at build time).
const groups = [
  {
    title: 'Main pages',
    links: [
      { to: '/',         label: 'Home',          desc: 'Overview of Smart Study, features and how to use it.' },
      { to: '/guides',   label: 'Study Guides',  desc: 'All free study guides in one place.' },
      { to: '/contact',  label: 'Contact Us',    desc: 'Questions, feedback or support requests.' },
      { to: '/register', label: 'Create a free account', desc: 'Set up your study profile and generate a weekly plan.' },
      { to: '/login',    label: 'Login',         desc: 'Access your dashboard, planner, timer and analytics.' },
    ],
  },
  {
    title: 'Study guides',
    links: guides.map(g => ({ to: `/guides/${g.slug}`, label: g.title, desc: g.description })),
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy-policy',       label: 'Privacy Policy',       desc: 'What data we collect, how we use it, and advertising cookies.' },
      { to: '/terms-and-conditions', label: 'Terms & Conditions',   desc: 'Rules for using the Smart Study website and app.' },
    ],
  },
]

export default function Sitemap() {
  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen flex flex-col transition-colors duration-200">
      <SEO
        title="Sitemap – Smart Study"
        description="A complete list of pages on Smart Study: study guides, help, contact and legal pages."
        canonical="https://razasmartstudy.in/sitemap"
      />
      <LandingNavbar />

      <header className="bg-indigo-600 dark:bg-indigo-800 pt-28 pb-12 px-4 text-center">
        <span className="text-5xl">🗺️</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Sitemap</h1>
        <p className="text-indigo-100 mt-3 max-w-xl mx-auto text-sm sm:text-base">
          Every page on Smart Study, in one place.
        </p>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-12 space-y-10">
        {groups.map(group => (
          <section key={group.title}>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
              {group.title}
            </h2>
            <ul className="space-y-4">
              {group.links.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold">{l.label}</Link>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{l.desc}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>

      <SiteFooter />
    </div>
  )
}
