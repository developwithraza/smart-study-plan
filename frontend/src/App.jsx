import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { PlanProvider } from './context/PlanContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CookieConsent from './components/CookieConsent'
import Home from './pages/Home' // landing page stays in the main bundle for fastest first paint

// Every other route is split into its own chunk and loaded on demand
// (e.g. recharts only downloads when /analytics is opened).
const Login              = lazy(() => import('./pages/Login'))
const Register           = lazy(() => import('./pages/Register'))
const Dashboard          = lazy(() => import('./pages/Dashboard'))
const Planner            = lazy(() => import('./pages/Planner'))
const Timer              = lazy(() => import('./pages/Timer'))
const Analytics          = lazy(() => import('./pages/Analytics'))
const Settings           = lazy(() => import('./pages/Settings'))
const PrivacyPolicy      = lazy(() => import('./pages/PrivacyPolicy'))
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'))
const Contact            = lazy(() => import('./pages/Contact'))
const Guides             = lazy(() => import('./pages/Guides'))
const GuideArticle       = lazy(() => import('./pages/GuideArticle'))
const NotFound           = lazy(() => import('./pages/NotFound'))
const Sitemap            = lazy(() => import('./pages/Sitemap'))

function PageLoader() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  )
}

function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        {/* Inner boundary keeps Navbar/Footer visible while a page chunk loads */}
        <Suspense fallback={<PageLoader />}>{children}</Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <PlanProvider>
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
            <CookieConsent />
            <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"         element={<Home />} />
              <Route path="/login"    element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
              <Route path="/planner"   element={<ProtectedRoute><Layout><Planner /></Layout></ProtectedRoute>} />
              <Route path="/timer"     element={<ProtectedRoute><Layout><Timer /></Layout></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><Layout><Analytics /></Layout></ProtectedRoute>} />
              <Route path="/settings"  element={<ProtectedRoute><Layout><Settings /></Layout></ProtectedRoute>} />
              <Route path="/privacy-policy"      element={<PrivacyPolicy />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/contact"              element={<Contact />} />
              <Route path="/guides"               element={<Guides />} />
              <Route path="/guides/:slug"         element={<GuideArticle />} />
              <Route path="/sitemap"              element={<Sitemap />} />
              <Route path="*"                     element={<NotFound />} />
            </Routes>
            </Suspense>
          </PlanProvider>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
