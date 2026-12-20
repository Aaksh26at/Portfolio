import { database } from '@/lib/admin-store'
import { syncGithubDrafts } from '@/lib/github-drafts'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 })
  }
  await database('rpc/portfolio_snapshot',{method:'POST',body:'{}'})
  return Response.json(await syncGithubDrafts())
}
