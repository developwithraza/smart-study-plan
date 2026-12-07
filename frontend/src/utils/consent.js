// Cookie consent: stores the visitor's choice and forwards it to Google's ad tags.
// The *default* consent state is set by an inline script in index.html (before the
// AdSense script loads), so the stored choice is applied even before React starts.

const KEY = 'cookieConsent'
export const OPEN_EVENT = 'open-cookie-settings'

export function getConsent() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null   // { ads: boolean, date: ISO string } | null
  } catch {
    return null
  }
}

export function saveConsent(ads) {
  const value = { ads, date: new Date().toISOString() }
  try { localStorage.setItem(KEY, JSON.stringify(value)) } catch { /* storage blocked */ }
  applyConsent(ads)
  return value
}

// Tell Google tags about the choice (Consent Mode v2) and the AdSense
// non-personalized-ads flag as a fallback.
export function applyConsent(ads) {
  if (typeof window === 'undefined') return
  const state = ads ? 'granted' : 'denied'
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage:         state,
      ad_user_data:       state,
      ad_personalization: state,
      analytics_storage:  state,
    })
  }
  window.adsbygoogle = window.adsbygoogle || []
  window.adsbygoogle.requestNonPersonalizedAds = ads ? 0 : 1
}

// Re-open the banner from anywhere (e.g. a "Cookie settings" link in the footer)
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}
