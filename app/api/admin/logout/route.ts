import { database } from '@/lib/admin-store'
import { NextResponse } from 'next/server'
import { ADMIN_COOKIE, sameOrigin, sessionToken } from '@/lib/admin-auth'
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 })
  const token = await sessionToken()
  if (token) await database('portfolio_sessions?token=eq.'+token,{method:'DELETE'})
  const response = NextResponse.json({ ok: true })
  response.cookies.set(ADMIN_COOKIE, '', { maxAge: 0, path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' })
  return response
}
