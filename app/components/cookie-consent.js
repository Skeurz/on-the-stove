const STORAGE_KEY = 'cookie-consent'
const CHANGE_EVENT = 'cookie-consent-change'
let sessionConsent = null

export function getCookieConsent() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === 'accepted' || value === 'declined' ? value : null
  } catch {
    return sessionConsent
  }
}

export function getServerCookieConsent() {
  return null
}

export function subscribeToCookieConsent(callback) {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function setCookieConsent(value) {
  sessionConsent = value
  try {
    window.localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Keep the choice for this visit if browser storage is unavailable.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}
