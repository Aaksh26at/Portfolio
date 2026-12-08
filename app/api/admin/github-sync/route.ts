import { guard, apiError } from '@/lib/admin-request'
import { lastGithubSync, syncGithubDrafts } from '@/lib/github-drafts'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: Request) {
  const denied = await guard(request)
  if (denied) return denied
  try { return Response.json(await lastGithubSync()) } catch (error) { return apiError(error) }
}

export async function POST(request: Request) {
  const denied = await guard(request)
  if (denied) return denied
  try { return Response.json(await syncGithubDrafts()) } catch (error) { return apiError(error) }
}
