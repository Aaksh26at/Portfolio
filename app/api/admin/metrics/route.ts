import { guard, apiError } from '@/lib/admin-request'
import { database } from '@/lib/admin-store'

export async function GET(request: Request) {
  const denied = await guard(request)
  if (denied) return denied
  try {
    const now = Date.now() + 330 * 60000
    const days = Array.from({length:30},(_,i)=>new Date(now-(29-i)*86400000).toISOString().slice(0,10))
    const response = await database('portfolio_daily?select=day,metric,hits&day=gte.' + days[0] + '&order=day.asc')
    return Response.json({days,rows:await response.json()},{headers:{'Cache-Control':'private, no-store'}})
  } catch (e) { return apiError(e) }
}
