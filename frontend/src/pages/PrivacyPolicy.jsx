import { Link } from 'react-router-dom'
import LandingNavbar from '../components/LandingNavbar'
import SEO from '../components/SEO'

const CONTACT_EMAIL = 'devlopwithr@gmail.com'
const CONTACT_PHONE = '+91 6200820423'
const EFFECTIVE_DATE = 'January 1, 2025'

const sections = [
  {
    emoji: '📋',
    title: '1. Information We Collect',
    content: [
      'Account Information: When you register, we collect your name, email address, password (hashed), and class/exam level (e.g., Class 10, JEE, NEET, UPSC).',
      'Study Data: Study plans you generate, daily session logs, timer records, subject progress, and analytics data you create while using Smart Study.',
      'Contact & Suggestions: Messages you send via the Contact form or Suggestion form, including name, email, phone, and message content.',
      'Device & Usage Data: Browser type, device type, IP address, pages visited, and app usage patterns — collected automatically to improve performance.',
    ],
  },
  {
    emoji: '🎯',
    title: '2. How We Use Your Information',
    content: [
      'To create and manage your Smart Study account.',
      'To generate personalized study plans based on your subjects, hours, and exam date.',
      'To display your progress analytics, session history, and performance insights.',
      'To send important service updates, account notifications, and support responses.',
      'To improve our platform features, fix bugs, and enhance user experience.',
      'To respond to your contact and suggestion submissions.',
    ],
  },
  {
    emoji: '🔒',
    title: '3. Data Security',
    content: [
      'Your password is stored using industry-standard bcrypt hashing — we never store plain-text passwords.',
      'All data transmission between your device and our servers is encrypted via HTTPS/TLS.',
      'Authentication is handled using secure JWT tokens with expiry.',
      'We do not sell, rent, or trade your personal information to any third party.',
      'Access to user data is restricted to authorized personnel only.',
    ],
  },
  {
    emoji: '📱',
    title: '4. Mobile Application',
    content: [
      'Our Android app (built with React Native / Expo) may request permissions such as internet access and local storage to function correctly.',
      'The app does not access your camera, microphone, contacts, or location.',
      'Study data created in the app is synced to our secure backend servers.',
      'You can delete your account and all associated data at any time by contacting us.',
    ],
  },
  {
    emoji: '🍪',
    title: '5. Cookies & Local Storage',
    content: [
      'We use localStorage to store your authentication token and theme preference (dark/light mode).',
      'We use sessionStorage to track visitor count for analytics purposes.',
      'We do not use third-party advertising cookies or tracking pixels.',
      'You can clear your browser storage at any time; this will log you out of the app.',
    ],
  },
  {
    emoji: '👶',
    title: '6. Children\'s Privacy',
    content: [
      'Smart Study is designed for students of all ages, including those under 18.',
      'We do not knowingly collect sensitive personal information from children under 13 without parental consent.',
      'Parents or guardians may contact us to review or delete their child\'s account data.',
    ],
  },
  {
    emoji: '🔗',
    title: '7. Third-Party Services',
    content: [
      'Our platform may contain links to external websites (e.g., GitHub, social media). We are not responsible for their privacy practices.',
      'The Android APK is distributed via Expo EAS — subject to Expo\'s privacy policy.',
      'We do not integrate third-party advertising networks.',
    ],
  },
  {
    emoji: '✏️',
    title: '8. Your Rights',
    content: [
      'Access: You can view all your study data, plans, and sessions from your dashboard.',
      'Update: You can update your profile information from the Settings page.',
      'Delete: You can request complete deletion of your account and data by emailing us.',
      'Portability: You can request an export of your study data by contacting support.',
    ],
  },
  {
    emoji: '🔄',
    title: '9. Changes to This Policy',
    content: [
      'We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements.',
      'We will notify registered users of significant changes via email or an in-app notification.',
      'Continued use of Smart Study after changes constitutes acceptance of the updated policy.',
    ],
  },
]

export default function PrivacyPolicy() {
  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen transition-colors duration-200">
      <SEO
        title="Privacy Policy – Smart Study"
        description="Learn how Smart Study collects, uses, and protects your personal data. Read our full privacy policy for students using our study planner app."
        keywords="privacy policy, Smart Study privacy, data protection, student data, study app privacy"
        canonical="https://razasmartstudy.in/privacy-policy"
      />
      <LandingNavbar />

      {/* Hero */}
      <div className="bg-indigo-600 dark:bg-indigo-800 pt-28 pb-12 px-4 text-center">
        <span className="text-5xl">🔐</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Privacy Policy</h1>
        <p className="text-indigo-200 mt-2 text-sm">Effective Date: {EFFECTIVE_DATE}</p>
        <p className="text-indigo-100 mt-3 max-w-xl mx-auto text-sm">
          At Smart Study, your privacy is our priority. This policy explains what data we collect, how we use it, and how we protect it.
        </p>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-10">
        {sections.map((s) => (
          <div key={s.title}>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
              <span>{s.emoji}</span> {s.title}
            </h2>
            <ul className="space-y-2">
              {s.content.map((item, i) => (
                <li key={i} className="flex gap-2 text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  <span className="text-indigo-500 mt-0.5 shrink-0">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Contact */}
        <div className="bg-indigo-50 dark:bg-gray-800 rounded-2xl p-6 border border-indigo-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
            <span>📬</span> 10. Contact Us
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
            If you have any questions, concerns, or requests regarding this Privacy Policy, please reach out:
          </p>
          <div className="space-y-2 text-sm">
            <p className="text-gray-700 dark:text-gray-300">
              📧 Email:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="text-gray-700 dark:text-gray-300">
              📞 Phone / WhatsApp:{' '}
              <a href={`https://wa.me/916200820423`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                {CONTACT_PHONE}
              </a>
            </p>
            <p className="text-gray-700 dark:text-gray-300">📍 Darbhanga, Bihar, India</p>
          </div>
        </div>

        <div className="text-center pt-4">
          <Link to="/" className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
