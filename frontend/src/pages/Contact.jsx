import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import LandingNavbar from '../components/LandingNavbar'
import SEO from '../components/SEO'
import { submitContact } from '../api/api'

const whatsappIcons = (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48">
    <path fill="#fff" d="M4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98c-0.001,0,0,0,0,0h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303z" />
    <path fill="#40c351" d="M35.176,12.832c-2.98-2.982-6.941-4.625-11.157-4.626c-8.704,0-15.783,7.076-15.787,15.774c-0.001,2.981,0.833,5.883,2.413,8.396l0.376,0.597l-1.595,5.821l5.973-1.566l0.577,0.342c2.422,1.438,5.2,2.198,8.032,2.199h0.006c8.698,0,15.777-7.077,15.78-15.776C39.795,19.778,38.156,15.814,35.176,12.832z" />
    <path fill="#fff" fillRule="evenodd" d="M19.268,16.045c-0.355-0.79-0.729-0.806-1.068-0.82c-0.277-0.012-0.593-0.011-0.909-0.011c-0.316,0-0.83,0.119-1.265,0.594c-0.435,0.475-1.661,1.622-1.661,3.956c0,2.334,1.7,4.59,1.937,4.906c0.237,0.316,3.282,5.259,8.104,7.161c4.007,1.58,4.823,1.266,5.693,1.187c0.87-0.079,2.807-1.147,3.202-2.255c0.395-1.108,0.395-2.057,0.277-2.255c-0.119-0.198-0.435-0.316-0.909-0.554s-2.807-1.385-3.242-1.543c-0.435-0.158-0.751-0.237-1.068,0.238c-0.316,0.474-1.225,1.543-1.502,1.859c-0.277,0.317-0.554,0.357-1.028,0.119c-0.474-0.238-2.002-0.738-3.815-2.354c-1.41-1.257-2.362-2.81-2.639-3.285c-0.277-0.474-0.03-0.731,0.208-0.968c0.213-0.213,0.474-0.554,0.712-0.831c0.237-0.277,0.316-0.475,0.474-0.791c0.158-0.317,0.079-0.594-0.04-0.831C20.612,19.329,19.69,16.983,19.268,16.045z" clipRule="evenodd" />
  </svg>
)

const contactInfo = [
  { icon: '📧', label: 'Email', value: 'devlopwithr@gmail.com', href: 'mailto:devlopwithr@gmail.com' },
  { icon: '📞', label: 'Phone', value: '+91 6200820423', href: 'tel:+916200820423' },
  { icon: whatsappIcons, label: 'WhatsApp', value: '+91 6200820423', href: 'https://wa.me/916200820423' },
  { icon: '📍', label: 'Address', value: 'Darbhanga, Bihar, India' },
]

export default function Contact() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', address: '' })
  const [loading, setLoading] = useState(false)

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await submitContact(form)
      toast.success('Message sent! We will get back to you soon.')
      setForm({ first_name: '', last_name: '', email: '', phone: '', address: '' })
    } catch {
      toast.error('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen transition-colors duration-200">
      <SEO
        title="Contact Us – Smart Study"
        description="Get in touch with the Smart Study team. We are here to help with your study plans, app issues, or any questions about our platform."
        keywords="contact smart study, smart study support, study planner help, contact devlopwithr"
        canonical="https://razasmartstudy.in/contact"
      />
      <LandingNavbar />

      {/* Hero */}
      <div className="bg-indigo-600 dark:bg-indigo-800 pt-28 pb-12 px-4 text-center">
        <span className="text-5xl">📬</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Contact Us</h1>
        <p className="text-indigo-200 mt-2 max-w-xl mx-auto text-sm">
          Have a question, feedback, or need help? We'd love to hear from you. Reach out and we'll respond within 24 hours.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">Get in Touch</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Whether you have a question about features, need technical support, or want to share feedback — we're here.
            </p>
          </div>

          <div className="space-y-5">
            {contactInfo.map(({ icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-4">
                <span className="text-2xl mt-0.5">{icon}</span>
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">{label}</p>
                  {href ? (
                    <a href={href} target={href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      className="text-indigo-500 hover:underline text-sm">{value}</a>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Response time note */}
          <div className="bg-indigo-50 dark:bg-gray-800 rounded-xl p-4 border border-indigo-100 dark:border-gray-700">
            <p className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">⏱ Response Time</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              We typically respond within <strong>24 hours</strong> on weekdays. For urgent issues, WhatsApp is the fastest way to reach us.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-5">Send a Message</h2>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input name="first_name" value={form.first_name} onChange={handle}
                placeholder="First Name" required className="input-field" />
              <input name="last_name" value={form.last_name} onChange={handle}
                placeholder="Last Name" required className="input-field" />
            </div>
            <input name="email" type="email" value={form.email} onChange={handle}
              placeholder="Email Address" required className="input-field w-full" />
            <input name="phone" value={form.phone} onChange={handle}
              placeholder="Phone Number" required className="input-field w-full" />
            <input name="address" value={form.address} onChange={handle}
              placeholder="Address (optional)" className="input-field w-full" />
            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition">
              {loading ? 'Sending...' : '📤 Send Message'}
            </button>
          </form>
        </div>
      </div>

      {/* Back link */}
      <div className="text-center pb-12">
        <Link to="/" className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium">
          ← Back to Home
        </Link>
      </div>

      <style>{`
        .input-field {
          border: 1px solid #d1d5db;
          border-radius: 0.75rem;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          background: white;
          color: #111827;
          outline: none;
          transition: border-color 0.2s;
        }
        .input-field:focus { border-color: #6366f1; box-shadow: 0 0 0 2px rgba(99,102,241,0.2); }
        .dark .input-field { background: #1f2937; border-color: #374151; color: white; }
        .dark .input-field::placeholder { color: #9ca3af; }
      `}</style>
    </div>
  )
}
