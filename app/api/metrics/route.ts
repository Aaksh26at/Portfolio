import { sameOrigin } from '@/lib/admin-auth'
import { database, storageConfigured } from '@/lib/admin-store'
import { metrics, type Metric } from '@/lib/metrics'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null,{status:403})
  const size = Number(request.headers.get('content-length'))
  if (!size || size > 16) return new Response(null,{status:400})
  const metric = await request.text()
  if (!metrics.includes(metric as Metric)) return new Response(null,{status:400})
  if (!storageConfigured()) return new Response(null,{status:503})
  try {
    await database('rpc/portfolio_count',{method:'POST',body:JSON.stringify({metric_name:metric})})
    return new Response(null,{status:204})
  } catch { return new Response(null,{status:503}) }
}
