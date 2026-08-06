import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import LandingNavbar from '../components/LandingNavbar'
import SEO from '../components/SEO'
import { submitContact, submitSuggestion } from '../api/api'
import { useTheme } from '../context/ThemeContext'

const APK_URL = 'https://expo.dev/artifacts/eas/ZNGh1UJ1cv9N-poFNCdFZJNuTw5bvL8GdNKhHA_MlvA.apk'

const fadeUp = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.55 } } }
const stagger = { show: { transition: { staggerChildren: 0.1 } } }

// ── Section wrapper ──────────────────────────────────────────────────────────
function Section({ id, className = '', children }) {
  return (
    <motion.section
      id={id}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      className={`py-16 px-4 ${className}`}
    >
      <div className=" mx-auto">{children}</div>
    </motion.section>
  )
}

function SectionTitle({ emoji, title, sub }) {
  return (
    <div className="text-center mb-10">
      <span className="text-4xl">{emoji}</span>
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{title}</h2>
      {sub && <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-xl mx-auto">{sub}</p>}
    </div>
  )
}

// ── 1. Hero ──────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Muted background video */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/clip.mp4"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-indigo-900/70 dark:bg-gray-950/80" />

      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mt-4 leading-tight">
            Smart Study
          </h1>
          <p className="text-xl sm:text-2xl text-indigo-200 font-medium mt-2">
            Learn Smarter, Achieve More
          </p>
          <p className="text-gray-300 mt-4 text-base sm:text-lg max-w-xl mx-auto">
            Personalized study plans for  Board, JEE, NEET & UPSC. Track progress, manage time, and ace your exams.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link to="/register"
              className="bg-indigo-500 hover:bg-indigo-400 text-white font-bold px-7 py-3 rounded-xl text-base transition shadow-lg">
              🚀 Start Learning Today
            </Link>
            <a href={APK_URL} download
              className="bg-green-500 hover:bg-green-400 text-white font-bold px-7 py-3 rounded-xl text-base transition shadow-lg flex items-center gap-2">
              📱 Download App
            </a>
            <Link to="/login"
              className="border-2 border-white/60 hover:border-white text-white font-bold px-7 py-3 rounded-xl text-base transition">
              Login / Register
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 text-2xl"
      >↓</motion.div>
    </section>
  )
}

// ── 2. Features ──────────────────────────────────────────────────────────────
const features = [
  { icon: '📊', title: 'Progress Tracking', desc: 'Visual analytics to monitor daily, weekly and subject-wise progress in real time.' },
  { icon: '📅', title: 'Study Planner', desc: 'Auto-generated weekly timetables tailored to your subjects, hours and exam date.' },
  { icon: '⏱', title: 'Focus Timer', desc: 'Pomodoro-style session timer with missed-slot alerts to keep you on track.' },
  { icon: '🎯', title: 'Smart Goals', desc: 'Set priority subjects and daily hour targets. The app adapts your plan automatically.' },
]

// ── 3. Courses ───────────────────────────────────────────────────────────────
const courses = [
  { icon: '📘', label: 'Class 10' },
  { icon: '📗', label: 'Class 11' },
  { icon: '📙', label: 'Class 12' },
  { icon: '🔬', label: 'JEE' },
  { icon: '🧬', label: 'NEET' },
  { icon: '🏛', label: 'UPSC' },
]

// ── 4. Categories ────────────────────────────────────────────────────────────
const categories = [
  { icon: '➕', label: 'Mathematics' },
  { icon: '🔭', label: 'Science' },
  { icon: '⚡', label: 'Physics' },
  { icon: '🧪', label: 'Chemistry' },
  { icon: '🌿', label: 'Biology' },
  { icon: '📖', label: 'English' },
  { icon: '🗣', label: 'Hindi' },
]

// ── 5. Why Choose ────────────────────────────────────────────────────────────
const whyChoose = [
  { icon: '🎮', title: 'Interactive Learning', desc: 'Gamified progress, badges and streaks make studying engaging and fun.' },
  { icon: '📱', title: 'Mobile Friendly', desc: 'Full-featured Android app. Study anywhere, anytime — even offline.' },
  { icon: '🔒', title: 'Secure & Private', desc: 'Your data is encrypted and never shared. Your study journey stays yours.' },
  { icon: '⚡', title: 'Instant Plans', desc: 'Generate a complete 7-day study plan in seconds based on your schedule.' },
]

// ── 6. Learning Process ──────────────────────────────────────────────────────
const steps = [
  { step: '01', icon: '📝', title: 'Register', desc: 'Create your free account in under a minute.' },
  { step: '02', icon: '⏰', title: 'Set Your Hours', desc: 'Choose how many hours you want to study every day.' },
  { step: '03', icon: '📚', title: 'Learn', desc: 'Follow your personalized plan and complete daily sessions.' },
  { step: '04', icon: '📈', title: 'Track Progress', desc: 'Review analytics and improve your weak areas.' },
]

// ── 7. Stats ─────────────────────────────────────────────────────────────────
const stats = [
  { icon: '👨‍🎓', value: '100+', label: 'Students' },
  { icon: '✅', value: '500+', label: 'Total Sessions Done' },
  { icon: '📅', value: '300+', label: 'Total Plans Created' },
]

// ── About / Project ──────────────────────────────────────────────────────────
function AboutProject() {
  return (
    <Section id="about" className="bg-white dark:bg-gray-950">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-4xl">🎓</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white mt-3">About Smart Study</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-2xl mx-auto text-base">
            A free, intelligent study planning platform built for every Indian student — from Class 10 to UPSC.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-center mb-14">
          <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop"
              alt="Students studying on laptop"
              className="w-full h-72 sm:h-80 object-cover"
              loading="lazy"
            />
          </motion.div>
          <motion.div variants={fadeUp} className="space-y-4 text-gray-600 dark:text-gray-300 text-base leading-relaxed">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white">What is Smart Study?</h3>
            <p>
              Smart Study is a free, generate  study plan management platform designed specifically for Indian students
              preparing for Board exams, JEE, NEET, and UPSC. In a country where millions of students compete for limited
              seats, having a structured, personalized study plan is no longer a luxury — it is a necessity.
            </p>
            <p>
              We built Smart Study to bridge the gap between ambition and execution. Most students know what they need to
              study, but they struggle with <em>when</em> to study, <em>how much</em> to study, and <em>how to stay
              consistent</em> over months of preparation. Smart Study solves exactly that.
            </p>
            <p>
              Whether you are a Class 10 student preparing for your first board exam or a UPSC aspirant juggling
              multiple subjects across years, Smart Study adapts to your schedule, your pace, and your goals.
            </p>
          </motion.div>
        </div>

       

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <motion.div variants={fadeUp} className="bg-white dark:bg-gray-800 border border-indigo-100 dark:border-gray-700 rounded-2xl p-7 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🎯</span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Our Aim</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">
              Our aim is to democratize smart study habits for every Indian student, regardless of their background,
              location, or financial situation. We believe that every student deserves access to the same quality of
              planning tools that top rankers use — and we are committed to providing that for free.
            </p>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">
              We aim to reduce exam anxiety by replacing last-minute panic with consistent, well-structured daily
              routines. By automating the planning process, we free up mental energy so students can focus entirely
              on learning rather than worrying about what to study next.
            </p>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
              Our aim extends beyond just academics — we want to build lifelong habits of discipline, time management,
              and self-improvement in every student who uses Smart Study.
            </p>
          </motion.div>

          <motion.div variants={fadeUp} className="bg-white dark:bg-gray-800 border border-green-100 dark:border-gray-700 rounded-2xl p-7 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🚀</span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Our Goal</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">
              Our short-term goal is to help 10,000 students across India create and follow personalized study plans
              that lead to measurable improvement in their exam scores. We track real outcomes — not just sign-ups —
              because we care about actual student success.
            </p>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">
              Our long-term goal is to become India's most trusted free study planning platform, covering every major
              competitive exam including JEE Advanced, NEET PG, UPSC Mains, and state-level board exams. We plan to
              introduce AI-powered weak-area detection, peer study groups, and mentor connect features.
            </p>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
              Ultimately, we want Smart Study to be the first app every Indian student opens in the morning and the
              last one they check before sleeping — a trusted companion throughout their academic journey.
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          <motion.div variants={fadeUp} className="space-y-4 text-gray-600 dark:text-gray-300 text-base leading-relaxed">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Our Vision for Indian Education</h3>
            <p>
              India produces millions of graduates every year, yet a significant portion of students feel underprepared
              for competitive exams. The problem is rarely intelligence — it is almost always a lack of structured
              preparation. Smart Study is our answer to this systemic challenge.
            </p>
            <p>
              We envision a future where every student in a small town in Bihar has the same planning advantage as a
              student in a top coaching institute in Kota. Technology should be the great equalizer, and Smart Study
              is our contribution to making that vision real.
            </p>
            <p>
              We are committed to keeping Smart Study free forever for students. Our platform will always prioritize
              student success over monetization. Because when our students succeed, we succeed.
            </p>
          </motion.div>
          <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop"
              alt="Student focused on studies"
              className="w-full h-72 sm:h-80 object-cover"
              loading="lazy"
            />
          </motion.div>
        </div>
      </div>
    </Section>
  )
}

// ── How to Use ────────────────────────────────────────────────────────────────
const howToUseSteps = [
  {
    step: '01',
    title: 'Create Your Free Account',
    desc: 'Visit the homepage and click "Start Learning Today" or "Register". Fill in your name, email, password, and select your class or exam (Class 10, 12, JEE, NEET, UPSC). Your account is ready in under 60 seconds — no credit card, no subscription required.',
  },
  {
    step: '02',
    title: 'Set Up Your Study Profile',
    desc: 'After logging in, go to Settings and configure your daily study hours, preferred subjects, and your target exam date. Smart Study uses this information to generate a plan that fits your real schedule — not an ideal one.',
  },
  {
    step: '03',
    title: 'Generate Your Personalized Plan',
    desc: 'Head to the Planner section and click "Generate Plan". The system instantly creates a week-by-week study timetable, distributing subjects based on their weightage, your weak areas, and the time remaining before your exam.',
  },
  {
    step: '04',
    title: 'Start a Focus Session with the Timer',
    desc: 'Use the built-in Pomodoro-style Focus Timer to start a study session. Set your subject, start the timer, and study without distractions. The app tracks your session duration and marks it as complete when you finish.',
  },
  {
    step: '05',
    title: 'Track Your Progress Daily',
    desc: 'Visit the Analytics section to see your daily, weekly, and subject-wise progress. Visual charts show you exactly how many hours you have studied, which subjects need more attention, and how your consistency is trending over time.',
  },
  {
    step: '06',
    title: 'Download the Mobile App',
    desc: 'For studying on the go, download our Android app using the "Download App" button. The mobile app has all the same features — planner, timer, analytics — and works offline so you can study even without internet.',
  },
]

function HowToUse() {
  return (
    <Section id="how-to-use" className="bg-indigo-50 dark:bg-gray-900">
      <SectionTitle emoji="📖" title="How to Use Smart Study" sub="Get started in 6 simple steps and transform your study routine." />
      <div className="max-w-4xl mx-auto space-y-5">
        {howToUseSteps.map((s, i) => (
          <motion.div key={i} variants={fadeUp}
            className="flex gap-5 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-600 text-white font-extrabold text-sm flex items-center justify-center shadow">
              {s.step}
            </div>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-white mb-1">{s.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{s.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

// ── User Avatar Placeholder ───────────────────────────────────────────────────
function UserAvatar({ name }) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  const palette = ['bg-indigo-500', 'bg-purple-500', 'bg-green-500', 'bg-pink-500', 'bg-orange-500']
  const color = palette[name.charCodeAt(0) % palette.length]
  return (
    <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
      {initials}
    </div>
  )
}

// ── 8. Testimonials ──────────────────────────────────────────────────────────
const testimonials = [
  { name: 'Rahul Kumar', class: 'Class 12 – Bihar Board', text: 'Smart Study helped me score 92% in boards! The planner kept me consistent every single day.' },
  { name: 'Priya Singh', class: 'NEET Aspirant', text: 'The subject-wise tracking showed me exactly where I was weak. Cleared NEET in first attempt!' },
  { name: 'Amit Sharma', class: 'JEE Aspirant', text: 'Best free study planner I have used. The timer feature is a game changer for focus sessions.' },
  { name: 'Neha Gupta', class: 'Class 10 – Bihar Board', text: 'I used to waste hours. Now I follow my plan and finish everything on time. Highly recommend!' },
]

// ── 9. FAQ ───────────────────────────────────────────────────────────────────
const faqs = [
  { q: 'How do I register?', a: 'Click "Start Learning Today" or "Register" on the homepage. Fill in your name, email, password and class — done in 30 seconds!' },
  { q: 'Can I download the APK?', a: 'Yes! Click the "Download App" button anywhere on this page to download the Android APK directly.' },
  { q: 'Is there a mobile app?', a: 'Yes, we have a full-featured Android app built with React Native / Expo. Download it using the link above.' },
  { q: 'How do I contact support?', a: 'Use the contact form below or email us at devlopwithr@gmail.com. We respond within 24 hours.' },
]

function FAQ() {
  const [open, setOpen] = useState(null)
  return (
    <Section id="faq" className="bg-gray-50 dark:bg-gray-900">
      <SectionTitle emoji="❓" title="Frequently Asked Questions" />
      <div className="max-w-2xl mx-auto space-y-3">
        {faqs.map((f, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full text-left px-5 py-4 flex justify-between items-center font-semibold text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-750 transition"
            >
              {f.q}
              <span className="text-indigo-500 text-xl">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && (
              <div className="px-5 pb-4 text-gray-600 dark:text-gray-400 text-sm">{f.a}</div>
            )}
          </div>
        ))}
      </div>
    </Section>
  )
}

// ── 10. Contact ──────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', address: '' })
  const [loading, setLoading] = useState(false)

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await submitContact(form)
      toast.success('Message sent successfully! We will get back to you soon.')
      setForm({ first_name: '', last_name: '', email: '', phone: '', address: '' })
    } catch {
      toast.error('Failed to send message. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <Section id="contact">
      <SectionTitle emoji="📬" title="Contact Us" sub="Have a question or need help? Reach out to us." />
      <div className="grid md:grid-cols-2 gap-10">
        {/* Info */}
        <div className="space-y-5">
          {[
            { icon: '📧', label: 'Email', value: 'devlopwithr@gmail.com' },
            { icon: '📞', label: 'Phone', value: '+91 6200820423' },
            { icon: '💬', label: 'WhatsApp', value: '+91 6200820423', href: 'https://wa.me/916200820423' },
            { icon: '📍', label: 'Address', value: 'darbhanga, Bihar, India' },
          ].map(({ icon, label, value, href }) => (
            <div key={label} className="flex items-start gap-4">
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">{label}</p>
                {href
                  ? <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline text-sm">{value}</a>
                  : <p className="text-gray-500 dark:text-gray-400 text-sm">{value}</p>
                }
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input name="first_name" value={form.first_name} onChange={handle} placeholder="First Name" required
              className="input-field" />
            <input name="last_name" value={form.last_name} onChange={handle} placeholder="Last Name" required
              className="input-field" />
          </div>
          <input name="email" type="email" value={form.email} onChange={handle} placeholder="Email" required
            className="input-field w-full" />
          <input name="phone" value={form.phone} onChange={handle} placeholder="Phone" required
            className="input-field w-full" />
          <input name="address" value={form.address} onChange={handle} placeholder="Address (optional)"
            className="input-field w-full" />
          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition">
            {loading ? 'Sending...' : '📤 Send Message'}
          </button>
        </form>
      </div>
    </Section>
  )
}

// ── Suggestion Form ──────────────────────────────────────────────────────────
function SuggestionForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await submitSuggestion(form)
      toast.success('Suggestion submitted! Thank you 🙏')
      setForm({ name: '', email: '', message: '' })
    } catch {
      toast.error('Failed to submit. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <Section id="suggestion" className="bg-indigo-50 dark:bg-gray-900">
      <SectionTitle emoji="💡" title="Share Your Suggestion" sub="Help us improve Smart Study. Your feedback matters!" />
      <form onSubmit={submit} className="max-w-lg mx-auto space-y-3">
        <input name="name" value={form.name} onChange={handle} placeholder="Your Name" required className="input-field w-full" />
        <input name="email" type="email" value={form.email} onChange={handle} placeholder="Email (optional)" className="input-field w-full" />
        <textarea name="message" value={form.message} onChange={handle} placeholder="Your suggestion..." required rows={4}
          className="input-field w-full resize-none" />
        <button type="submit" disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition">
          {loading ? 'Submitting...' : '💡 Submit Suggestion'}
        </button>
      </form>
    </Section>
  )
}
const whatsappIocns=<svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="100" height="100" viewBox="0 0 48 48">
<path fill="#fff" d="M4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98c-0.001,0,0,0,0,0h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303z"></path><path fill="#fff" d="M4.868,43.803c-0.132,0-0.26-0.052-0.355-0.148c-0.125-0.127-0.174-0.312-0.127-0.483l2.639-9.636c-1.636-2.906-2.499-6.206-2.497-9.556C4.532,13.238,13.273,4.5,24.014,4.5c5.21,0.002,10.105,2.031,13.784,5.713c3.679,3.683,5.704,8.577,5.702,13.781c-0.004,10.741-8.746,19.48-19.486,19.48c-3.189-0.001-6.344-0.788-9.144-2.277l-9.875,2.589C4.953,43.798,4.911,43.803,4.868,43.803z"></path><path fill="#cfd8dc" d="M24.014,5c5.079,0.002,9.845,1.979,13.43,5.566c3.584,3.588,5.558,8.356,5.556,13.428c-0.004,10.465-8.522,18.98-18.986,18.98h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5 M24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974 M24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974C24.014,42.974,24.014,42.974,24.014,42.974 M24.014,4C24.014,4,24.014,4,24.014,4C12.998,4,4.032,12.962,4.027,23.979c-0.001,3.367,0.849,6.685,2.461,9.622l-2.585,9.439c-0.094,0.345,0.002,0.713,0.254,0.967c0.19,0.192,0.447,0.297,0.711,0.297c0.085,0,0.17-0.011,0.254-0.033l9.687-2.54c2.828,1.468,5.998,2.243,9.197,2.244c11.024,0,19.99-8.963,19.995-19.98c0.002-5.339-2.075-10.359-5.848-14.135C34.378,6.083,29.357,4.002,24.014,4L24.014,4z"></path><path fill="#40c351" d="M35.176,12.832c-2.98-2.982-6.941-4.625-11.157-4.626c-8.704,0-15.783,7.076-15.787,15.774c-0.001,2.981,0.833,5.883,2.413,8.396l0.376,0.597l-1.595,5.821l5.973-1.566l0.577,0.342c2.422,1.438,5.2,2.198,8.032,2.199h0.006c8.698,0,15.777-7.077,15.78-15.776C39.795,19.778,38.156,15.814,35.176,12.832z"></path><path fill="#fff" fill-rule="evenodd" d="M19.268,16.045c-0.355-0.79-0.729-0.806-1.068-0.82c-0.277-0.012-0.593-0.011-0.909-0.011c-0.316,0-0.83,0.119-1.265,0.594c-0.435,0.475-1.661,1.622-1.661,3.956c0,2.334,1.7,4.59,1.937,4.906c0.237,0.316,3.282,5.259,8.104,7.161c4.007,1.58,4.823,1.266,5.693,1.187c0.87-0.079,2.807-1.147,3.202-2.255c0.395-1.108,0.395-2.057,0.277-2.255c-0.119-0.198-0.435-0.316-0.909-0.554s-2.807-1.385-3.242-1.543c-0.435-0.158-0.751-0.237-1.068,0.238c-0.316,0.474-1.225,1.543-1.502,1.859c-0.277,0.317-0.554,0.357-1.028,0.119c-0.474-0.238-2.002-0.738-3.815-2.354c-1.41-1.257-2.362-2.81-2.639-3.285c-0.277-0.474-0.03-0.731,0.208-0.968c0.213-0.213,0.474-0.554,0.712-0.831c0.237-0.277,0.316-0.475,0.474-0.791c0.158-0.317,0.079-0.594-0.04-0.831C20.612,19.329,19.69,16.983,19.268,16.045z" clip-rule="evenodd"></path>
</svg>
// ── Landing Footer ───────────────────────────────────────────────────────────
function LandingFooter() {
  const year = new Date().getFullYear()
  const { dark } = useTheme()
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 py-10 px-4">
      <div className=" mx-auto">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <img
              src={ '/dark-logo-bg.png'}
              alt="Smart Study"
              className="h-10 w-auto rounded-xl object-contain mb-2"
            />
            <p className="text-sm"> Board Smart Study Planner. Learn smarter, achieve more.</p>
          </div>

          {/* About */}
          <div>
            <p className="text-white font-semibold mb-3">About Us</p>
            <ul className="space-y-1 text-sm">
              <li><a href="#features" className="hover:text-indigo-400 transition">Features</a></li>
              <li><a href="#why" className="hover:text-indigo-400 transition">Why Smart Study</a></li>
              <li><a href="#stats" className="hover:text-indigo-400 transition">Our Stats</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <p className="text-white font-semibold mb-3">Legal</p>
            <ul className="space-y-1 text-sm">
              <li><a href="/privacy-policy" className="hover:text-indigo-400 transition">Privacy Policy</a></li>
              <li><a href="/terms-and-conditions" className="hover:text-indigo-400 transition">Terms & Conditions</a></li>
              <li><a href="/contact" className="hover:text-indigo-400 transition">Contact us</a></li>
            </ul>
          </div>

          {/* Social + APK */}
          <div>
            <p className="text-white font-semibold mb-3">Connect</p>
            <div className="flex gap-3 mb-4">
              {[
                
                { icon: whatsappIocns, label: 'WhatsApp', href: 'https://wa.me/916200820423' },
              ].map(s => (
                <a key={s.label} href={s.href} title={s.label} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 flex items-center justify-center bg-gray-800 hover:bg-indigo-600 rounded-lg transition text-lg">
                  {s.icon}
                </a>
              ))}
            </div>
            <a href={APK_URL} download
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition">
              📱 Download APK
            </a>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-sm">
          <p>&copy; {year} Smart Study. All rights reserved.</p>
          <p>Developed by <a href="https://github.com/amirwebdev" target="_blank" rel="noopener noreferrer"
            className="text-indigo-400 hover:underline font-semibold">Amir WebDev</a> 🚀</p>
        </div>
      </div>
    </footer>
  )
}

// ── Main Home Component ──────────────────────────────────────────────────────
export default function Home() {
  return (
    <div className="bg-white dark:bg-gray-950 transition-colors duration-200">
      <SEO
        title="Smart Study – Learn Smarter, Achieve More"
        description="Personalized study plans for Bihar Board, JEE, NEET & UPSC. Track progress, manage time, and ace your exams with Smart Study."
        keywords="smart study, Bihar Board, study planner, JEE, NEET, UPSC, study app"
        canonical="https://razasmartstudy.in/"
      />

      <LandingNavbar />

      {/* 1. Hero */}
      <Hero />

      {/* About / Project */}
      <AboutProject />

      {/* How to Use */}
      <HowToUse />

      {/* 2. Features */}
      <Section id="features">
        <SectionTitle emoji="✨" title="Features" sub="Everything you need to study smarter and score higher." />
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(f => (
            <motion.div key={f.title} variants={fadeUp}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition text-center">
              <span className="text-4xl">{f.icon}</span>
              <h3 className="font-bold text-gray-800 dark:text-white mt-3 mb-2">{f.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* 3. Popular Courses */}
      <Section id="courses" className="bg-indigo-50 dark:bg-gray-900">
        <SectionTitle emoji="🎓" title="Popular Courses" sub="Tailored plans for every exam and class level." />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {courses.map(c => (
            <Link key={c.label} to="/register"
              className="bg-white dark:bg-gray-800 rounded-2xl p-5 text-center shadow-sm border border-gray-100 dark:border-gray-700 hover:border-indigo-400 hover:shadow-md transition group">
              <span className="text-3xl">{c.icon}</span>
              <p className="font-semibold text-gray-700 dark:text-gray-300 mt-2 text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">{c.label}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* 4. Categories */}
      <Section id="categories">
        <SectionTitle emoji="📂" title="Categories" sub="Subject-wise plans to master every topic." />
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map(c => (
            <span key={c.label}
              className="flex items-center gap-2 bg-indigo-50 dark:bg-gray-800 border border-indigo-100 dark:border-gray-700 text-indigo-700 dark:text-indigo-300 font-semibold px-5 py-2.5 rounded-full text-sm hover:bg-indigo-100 dark:hover:bg-gray-700 transition cursor-default">
              {c.icon} {c.label}
            </span>
          ))}
        </div>
      </Section>

      {/* 5. Why Choose */}
      <Section id="why" className="bg-gray-50 dark:bg-gray-900">
        <SectionTitle emoji="🏆" title="Why Choose Smart Study" />
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyChoose.map(w => (
            <motion.div key={w.title} variants={fadeUp}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 text-center">
              <span className="text-4xl">{w.icon}</span>
              <h3 className="font-bold text-gray-800 dark:text-white mt-3 mb-2">{w.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{w.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* 6. Learning Process */}
      <Section id="process">
        <SectionTitle emoji="🗺" title="Learning Process" sub="Get started in 4 simple steps." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div key={i} className="relative text-center">
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[60%] w-full h-0.5 bg-indigo-200 dark:bg-indigo-800 z-0" />
              )}
              <div className="relative z-10 inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-600 text-white text-2xl shadow-lg mb-4">
                {s.icon}
              </div>
              <span className="block text-xs font-bold text-indigo-400 mb-1">STEP {s.step}</span>
              <h3 className="font-bold text-gray-800 dark:text-white mb-1">{s.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{s.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 7. Stats */}
      <Section id="stats" className="bg-indigo-600 dark:bg-indigo-800">
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {stats.map(s => (
            <motion.div key={s.label} variants={fadeUp}>
              <span className="text-5xl">{s.icon}</span>
              <p className="text-4xl font-extrabold text-white mt-3">{s.value}</p>
              <p className="text-indigo-200 mt-1 font-medium">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* 8. Testimonials */}
      <Section id="testimonials">
        <SectionTitle emoji="💬" title="Student Testimonials" sub="Real students, real results." />
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map(t => (
            <motion.div key={t.name} variants={fadeUp}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <p className="text-gray-600 dark:text-gray-300 text-sm italic mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <UserAvatar name={t.name} />
                <div>
                  <p className="font-bold text-gray-800 dark:text-white text-sm">{t.name}</p>
                  <p className="text-xs text-indigo-500 dark:text-indigo-400">{t.class}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* 9. FAQ */}
      <FAQ />
      {/* Suggestion Form */}
      <SuggestionForm />

      {/* 11. Footer */}
      <LandingFooter />

      {/* Global input style */}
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
