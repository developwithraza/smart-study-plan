import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

const APK_URL = 'https://expo.dev/artifacts/eas/ZNGh1UJ1cv9N-poFNCdFZJNuTw5bvL8GdNKhHA_MlvA.apk'

export default function LandingNavbar() {
  const { dark, toggle } = useTheme()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-200">
      <div className=" mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img
            src={dark ? '/dark-logo-bg.png' : '/light-logo-bg.png'}
            alt="Smart Study"
            className="h-10 w-auto rounded-xl object-contain"
          />
        </Link>

        <div className="flex items-center gap-2">
          {/* Contact link */}
         
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition text-lg"
            title={dark ? 'Switch to Light' : 'Switch to Dark'}
          >
            {dark ? '☀️' : '🌙'}
          </button>

          {/* Download APK */}
          <a
            href={APK_URL}
            download
            className="hidden sm:flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-3 py-2 rounded-lg transition"
          >
            📱 Download App
          </a>

          {/* Login */}
          <Link
            to="/login"
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
          >
            Login
          </Link>
        </div>
      </div>
    </nav>
  )
}
