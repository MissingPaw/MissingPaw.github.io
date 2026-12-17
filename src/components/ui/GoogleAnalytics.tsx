'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

interface GoogleAnalyticsProps {
  measurementId?: string;
}

function isLocalHostname(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local')
  );
}

export default function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  const [mode, setMode] = useState<'live' | 'debug' | null>(null);
  const trimmedId = measurementId?.trim();

  useEffect(() => {
    if (!trimmedId || !/^G-[A-Z0-9]+$/.test(trimmedId)) return;
    if (isLocalHostname(window.location.hostname)) {
      // Only opt-in test builds may send local visits to GA4 DebugView.
      if (process.env.NEXT_PUBLIC_GA_DEBUG === 'true') setMode('debug');
      return;
    }
    setMode('live');
  }, [trimmedId]);

  if (!mode || !trimmedId) {
    return null;
  }

  // The single config command sends the initial page_view automatically.
  const options = mode === 'debug' ? ', { debug_mode: true }' : '';

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(trimmedId)}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(trimmedId)}${options});
        `}
      </Script>
    </>
  );
}
