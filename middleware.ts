import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const dev = process.env.NODE_ENV !== 'production'
  const policy = [
    "default-src 'self'",
    "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'", "form-action 'self'",
    "img-src 'self' data: blob: https:", "media-src 'self' blob: https:",
    "style-src 'self' 'unsafe-inline'", "font-src 'self' data:",
    "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
    "worker-src 'self' blob:",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" + (dev ? " ws: wss:" : ""),
    "script-src 'self' 'nonce-" + nonce + "' https://www.googletagmanager.com" + (dev ? " 'unsafe-eval'" : ""),
  ].join('; ')
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', policy)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', policy)
  return response
}

export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] }
