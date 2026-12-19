'use client'

import { useEffect, useSyncExternalStore } from 'react'
import Script from 'next/script'
import { getCookieConsent, getServerCookieConsent, subscribeToCookieConsent } from './cookie-consent'

const TAG_ID = 'G-JZX1JYEXZY'

export default function GoogleTag() {
  const consent = useSyncExternalStore(subscribeToCookieConsent, getCookieConsent, getServerCookieConsent)

  useEffect(() => {
    // Also stop Analytics if the stored choice changes in another tab.
    window[`ga-disable-${TAG_ID}`] = consent !== 'accepted'
  }, [consent])

  if (consent !== 'accepted') return null

  return (
    <>
      <Script id="google-tag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
          window.gtag('js', new Date());
        `}
      </Script>
      <Script
        id="google-tag"
        src={`https://www.googletagmanager.com/gtm.js?id=${TAG_ID}`}
        strategy="afterInteractive"
      />
    </>
  )
}
