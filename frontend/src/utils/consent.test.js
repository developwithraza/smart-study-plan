import { getConsent, saveConsent, applyConsent, openCookieSettings, OPEN_EVENT } from './consent'

describe('consent utils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-07T10:00:00Z'))
    delete window.gtag
    delete window.adsbygoogle
  })
  afterEach(() => vi.useRealTimers())

  it('getConsent returns null when nothing is stored', () => {
    expect(getConsent()).toBeNull()
  })

  it('getConsent returns null for corrupted storage instead of throwing', () => {
    localStorage.setItem('cookieConsent', '{not json')
    expect(getConsent()).toBeNull()
  })

  it('saveConsent stores the choice with a timestamp and returns it', () => {
    const value = saveConsent(true)
    expect(value).toEqual({ ads: true, date: '2026-12-07T10:00:00.000Z' })
    expect(getConsent()).toEqual(value)
  })

  it('saveConsent(true) grants all Consent Mode v2 signals via gtag', () => {
    window.gtag = vi.fn()
    saveConsent(true)
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
      ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted',
    })
  })

  it('saveConsent(false) denies all signals via gtag', () => {
    window.gtag = vi.fn()
    saveConsent(false)
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    })
  })

  it('sets the AdSense non-personalised flag to 1 when ads are declined and 0 when accepted', () => {
    applyConsent(false)
    expect(window.adsbygoogle.requestNonPersonalizedAds).toBe(1)
    applyConsent(true)
    expect(window.adsbygoogle.requestNonPersonalizedAds).toBe(0)
  })

  it('keeps an existing adsbygoogle queue', () => {
    window.adsbygoogle = [{ pending: true }]
    applyConsent(false)
    expect(window.adsbygoogle).toHaveLength(1)
  })

  it('does not throw when gtag is not loaded', () => {
    expect(() => saveConsent(true)).not.toThrow()
  })

  it('still applies consent when localStorage is blocked', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    window.gtag = vi.fn()
    expect(() => saveConsent(false)).not.toThrow()
    expect(window.gtag).toHaveBeenCalled()
    spy.mockRestore()
  })

  it('openCookieSettings dispatches the open event', () => {
    const listener = vi.fn()
    window.addEventListener(OPEN_EVENT, listener)
    openCookieSettings()
    expect(listener).toHaveBeenCalledTimes(1)
    window.removeEventListener(OPEN_EVENT, listener)
  })
})
