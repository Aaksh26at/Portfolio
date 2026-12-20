import { guard, readJson } from '@/lib/admin-request'
import { allowLogin, checkPassword } from '@/lib/admin-auth'
import { database } from '@/lib/admin-store'
import { state, step, update, freshSecret, record, failed } from '@/lib/security'

export async function GET(request: Request) {
  const denied = await guard(request)
  if (denied) return denied
  const [config, events, snapshots] = await Promise.all([state(),
    database('portfolio_events?order=created_at.desc&limit=15'),
    database('portfolio_snapshots?select=saved_at&order=day.desc&limit=1')])
  return Response.json({enabled:!!config.secret,events:await events.json(),backup:(await snapshots.json())[0]?.saved_at},
    {headers:{'Cache-Control':'no-store'}})
}

export async function POST(request: Request) {
  const denied = await guard(request)
  if (denied) return denied
  if (!await allowLogin(request)) return new Response(null,{status:429})
  const { password, code } = await readJson(request,2048) as {password:string;code?:string}
  if (typeof password !== 'string' || !checkPassword(password)) {
    await failed()
    return new Response(null,{status:403})
  }
  if (!code) {
    const key = freshSecret()
    if (!await update('&secret=is.null',{pending:key,pending_until:new Date(Date.now()+600000).toISOString()}))
      return new Response(null,{status:409})
    return Response.json({key},{headers:{'Cache-Control':'no-store'}})
  }
  const {pending} = await state()
  const n = pending ? step(pending,code) : null
  if (n === null || !await (await database('rpc/portfolio_enable_factor',{method:'POST',body:JSON.stringify({candidate:pending,step_no:n})})).json()) {
    await failed()
    return new Response(null,{status:403})
  }
  await record('Authenticator enabled')
  return Response.json({ok:true})
}
