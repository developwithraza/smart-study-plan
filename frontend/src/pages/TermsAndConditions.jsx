import { Link } from 'react-router-dom'
import LandingNavbar from '../components/LandingNavbar'
import SEO from '../components/SEO'

const CONTACT_EMAIL = 'devlopwithr@gmail.com'
const CONTACT_PHONE = '+91 6200820423'
const EFFECTIVE_DATE = 'January 1, 2025'

const sections = [
  {
    emoji: '✅',
    title: '1. Acceptance of Terms',
    content: [
      'By registering an account or using Smart Study (web or Android app), you agree to be bound by these Terms and Conditions.',
      'If you do not agree with any part of these terms, please do not use our platform.',
      'These terms apply to all users including students, parents, and visitors.',
    ],
  },
  {
    emoji: '📚',
    title: '2. Description of Service',
    content: [
      'Smart Study is a free educational platform that provides personalized study plans for students preparing for Bihar Board (Class 10, 11, 12), JEE, NEET, and UPSC.',
      'Features include: auto-generated weekly study timetables, Pomodoro-style focus timer, subject-wise progress analytics, session tracking, and a mobile Android app.',
      'We reserve the right to modify, suspend, or discontinue any feature at any time without prior notice.',
    ],
  },
  {
    emoji: '👤',
    title: '3. User Accounts',
    content: [
      'You must provide accurate and complete information when registering (name, email, class/exam level).',
      'You are responsible for maintaining the confidentiality of your account password.',
      'You must notify us immediately at devlopwithr@gmail.com if you suspect unauthorized access to your account.',
      'One person may not maintain more than one active account.',
      'We reserve the right to suspend or terminate accounts that violate these terms.',
    ],
  },
  {
    emoji: '📋',
    title: '4. Acceptable Use',
    content: [
      'You agree to use Smart Study only for lawful, personal, and educational purposes.',
      'You must not attempt to hack, reverse-engineer, or disrupt the platform or its servers.',
      'You must not upload or share any harmful, offensive, or misleading content via contact or suggestion forms.',
      'You must not use automated bots or scripts to access or scrape the platform.',
      'Violation of these rules may result in immediate account termination.',
    ],
  },
  {
    emoji: '📊',
    title: '5. Study Data & Content',
    content: [
      'Study plans, session logs, and analytics data you generate belong to you.',
      'By using Smart Study, you grant us a limited license to store and process your data to provide the service.',
      'We do not claim ownership of your personal study content.',
      'You can delete your data at any time by contacting us or deleting your account.',
    ],
  },
  {
    emoji: '📱',
    title: '6. Mobile Application',
    content: [
      'The Smart Study Android APK is provided free of charge via Expo EAS.',
      'You download and install the APK at your own risk. We are not responsible for device compatibility issues.',
      'The app requires an internet connection for syncing study plans and analytics.',
      'We may release updates to the app; continued use implies acceptance of updated versions.',
    ],
  },
  {
    emoji: '🆓',
    title: '7. Free Service & No Warranty',
    content: [
      'Smart Study is currently provided free of charge.',
      'The platform is provided "as is" without warranties of any kind, express or implied.',
      'We do not guarantee uninterrupted, error-free, or 100% accurate service at all times.',
      'We are not responsible for any loss of study data due to technical failures, though we take all reasonable precautions.',
    ],
  },
  {
    emoji: '⚖️',
    title: '8. Limitation of Liability',
    content: [
      'Smart Study and its developers shall not be liable for any indirect, incidental, or consequential damages arising from your use of the platform.',
      'We are not responsible for exam results, academic outcomes, or decisions made based on the study plans generated.',
      'Our total liability to you for any claim shall not exceed the amount you paid us (which is zero, as the service is free).',
    ],
  },
  {
    emoji: '🔗',
    title: '9. Third-Party Links',
    content: [
      'Our platform may contain links to external websites such as GitHub, social media, or Expo.',
      'We are not responsible for the content, privacy practices, or availability of third-party websites.',
      'Accessing third-party links is at your own risk.',
      'Smart Study displays advertisements served by Google AdSense. Ads are provided by third parties and do not imply our endorsement of the advertised products or services. See our Privacy Policy for how advertising cookies are used.',
    ],
  },
  {
    emoji: '🔄',
    title: '10. Changes to Terms',
    content: [
      'We reserve the right to update these Terms and Conditions at any time.',
      'Significant changes will be communicated via email or an in-app notification.',
      'Your continued use of Smart Study after changes are posted constitutes your acceptance of the new terms.',
      'We recommend reviewing this page periodically.',
    ],
  },
  {
    emoji: '🏛️',
    title: '11. Governing Law',
    content: [
      'These Terms shall be governed by and construed in accordance with the laws of India.',
      'Any disputes arising from these terms shall be subject to the jurisdiction of courts in Darbhanga, Bihar, India.',
    ],
  },
]

export default function TermsAndConditions() {
  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen transition-colors duration-200">
      <SEO
        title="Terms & Conditions – Smart Study"
        description="Read the Terms and Conditions for using the Smart Study platform and Android app."
        canonical="https://razasmartstudy.in/terms-and-conditions"
      />
      <LandingNavbar />

      {/* Hero */}
      <div className="bg-indigo-600 dark:bg-indigo-800 pt-28 pb-12 px-4 text-center">
        <span className="text-5xl">📜</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Terms & Conditions</h1>
        <p className="text-indigo-200 mt-2 text-sm">Effective Date: {EFFECTIVE_DATE}</p>
        <p className="text-indigo-100 mt-3 max-w-xl mx-auto text-sm">
          Please read these terms carefully before using Smart Study. By using our platform, you agree to these terms.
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
            <span>📬</span> 12. Contact Us
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
            For any questions or concerns about these Terms and Conditions, please contact us:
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
              <a href="https://wa.me/916200820423" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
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
