import { database, readContent } from '@/lib/admin-store'
import { validateContent, type ManagedProject } from '@/lib/admin-content'


type Repository = {
  id: number
  name: string
  html_url: string
  description: string | null
  topics: string[]
  private: boolean
  created_at: string
  language: string | null
}

async function taggedRepositories() {
  const tagged: Repository[] = []
  for (let page = 1; ; page++) {
    const response = await fetch(
      `https://api.github.com/users/Aaksh26at/repos?type=owner&sort=full_name&per_page=100&page=${page}`,
      { cache: 'no-store', signal: AbortSignal.timeout(12000), headers: { Accept: 'application/vnd.github+json' } },
    )
    if (!response.ok) throw new Error('Unable to read public GitHub repositories')
    const repos: Repository[] = await response.json()
    tagged.push(...repos.filter(repo => !repo.private && repo.topics.includes('portfolio')))
    if (repos.length < 100) return tagged
  }
}

function addDrafts(projects: ManagedProject[], repos: Repository[]) {
  let added = 0
  let deferred = 0
  for (const repo of repos) {
    const url = repo.html_url.toLowerCase()
    if (projects.some(p => p.githubRepoId === repo.id || p.links.github?.toLowerCase().replace(/\/$/, '') === url)) continue
    if (projects.length >= 30) { deferred++; continue }
    const base = repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 58).replace(/^-|-$/g, '') || 'project'
    let slug = base
    for (let suffix = 2; projects.some(p => p.slug === slug); suffix++) slug = `${base}-${suffix}`
    projects.push({
      githubRepoId: repo.id, slug, title: repo.name, year: repo.created_at.slice(0, 4),
      published: false, featured: false, status: 'building', category: 'AI & web', accent: 'blue',
      description: (repo.description || '').slice(0, 5000), tagline: '', problem: '', approach: '', keyResult: '',
      technologies: repo.language ? [repo.language] : [], achievements: [], caseStudy: [], metrics: [],
      links: { github: repo.html_url, demo: '' },
    })
    added++
  }
  return { added, deferred }
}

export async function lastGithubSync() {
  const response = await database('portfolio_github_sync?select=completed_at,added,deferred&limit=1')
  return (await response.json())[0] ?? null
}

async function finishSync(counts: { added: number; deferred: number }) {
  const result = { ...counts, completed_at: new Date().toISOString() }
  await database('portfolio_github_sync', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ id: true, ...result }),
  })
  return result
}

export async function syncGithubDrafts() {
  const repos = await taggedRepositories()
  for (let attempt = 0; attempt < 3; attempt++) {
    const { content, revision } = await readContent()
    const counts = addDrafts(content.projects, repos)
    if (!counts.added) return finishSync(counts)
    const saved = await database('rpc/portfolio_save_content', {
      method: 'POST',
      body: JSON.stringify({ next_content: validateContent(content), expected_revision: revision }),
    })
    if (await saved.json()) return finishSync(counts)
  }
  throw new Error('Portfolio changed during sync. Please retry.')
}
