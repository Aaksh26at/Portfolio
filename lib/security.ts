import 'server-only'
import { createHash } from 'node:crypto'
import { TOTP, Secret } from 'otpauth'
import { database } from './admin-store'

export const digest = (s: string) => createHash('sha256').update(s).digest('hex')
export const freshSecret = () => new Secret({size:20}).base32
export async function state() {
  const [row] = await (await database('portfolio_security?id=eq.true')).json()
  if (!row) throw Error('Security configuration unavailable')
  return row
}
export async function update(filter: string, fields: object) {
  const response = await database('portfolio_security?id=eq.true&select=id'+filter, {
    method:'PATCH', headers:{Prefer:'return=representation'}, body:JSON.stringify(fields)
  })
  return (await response.json()).length === 1
}
export function step(secret: string, token: unknown) {
  if (typeof token !== 'string' || !/^\d{6}$/.test(token)) return null
  const timestamp = Date.now()
  const delta = new TOTP({secret:Secret.fromBase32(secret)}).validate({token, timestamp, window:1})
  return delta === null ? null : Math.floor(timestamp/30000)+delta
}
export async function verify(token: unknown) {
  const {secret} = await state()
  if (!secret) return true
  const n = step(secret,token)
  return n !== null && update('&last_step=lt.'+n,{last_step:n})
}
export async function record(event: string) {
  await database('portfolio_events',{method:'POST',body:JSON.stringify({event})})
}
export async function failed() {
  await record('Sign-in failed')
  try {
    const since = new Date(Date.now()-900000).toISOString()
    const failures = await (await database('portfolio_events?select=created_at&event=eq.Sign-in%20failed&limit=5&created_at=gte.'+since)).json()
    const {RESEND_API_KEY:key,CONTACT_FROM_EMAIL:from,CONTACT_TO_EMAIL:to} = process.env
    if (failures.length<5 || !key || !from || !to) return
    if (!await update('&or=(last_alert.is.null,last_alert.lt.'+since+')',{last_alert:new Date().toISOString()})) return
    const response = await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(5000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({from,to:[to],subject:'Portfolio sign-in warning',text:'At least five unsuccessful owner sign-ins occurred in 15 minutes. Check security activity in your portfolio dashboard.'})})
    await record(response.ok?'Alert accepted by email provider':'Alert delivery failed')
  } catch { console.warn('Security alert unavailable') }
}
