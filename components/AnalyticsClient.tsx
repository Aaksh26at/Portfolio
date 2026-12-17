'use client'

import { recordView } from '@/lib/metrics'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { GA_ID, trackProjectRoute } from '@/lib/analytics'

export function AnalyticsClient({ projectSlugs }: { projectSlugs: string[] }) {
  const pathname = usePathname()
  const previous = useRef('')
  useEffect(() => {
    if (pathname !== previous.current) {
      previous.current = pathname
      if (pathname === '/' || projectSlugs.some(slug => pathname === '/projects/'+slug)) recordView(pathname)
    }
    if (pathname.startsWith('/admin')) return
    trackProjectRoute(pathname, projectSlugs)
  }, [pathname, projectSlugs])
  if (!GA_ID || pathname.startsWith('/admin')) return null
  return <Script id="portfolio-ga4" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
}
