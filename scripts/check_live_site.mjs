import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const site = new URL('https://www.aakshat.in')

async function check(path, contentType) {
  const url = new URL(path, site)
  assert.equal(url.origin, site.origin, 'Sitemap entries must use the canonical origin')
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(20_000),
  })
  assert.equal(response.status, 200, `${url.pathname} returned ${response.status}`)
  const mimeType = response.headers.get('content-type')?.split(';')[0]
  assert.equal(mimeType, contentType, `${url.pathname} returned an unexpected content type`)
  if (contentType === 'text/html') {
    assert.match(response.headers.get('content-security-policy') || '', /frame-ancestors 'none'/)
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(response.headers.get('x-frame-options'), 'DENY')
    assert.ok(response.headers.has('strict-transport-security'))
  }
  console.log(`OK ${url.pathname}`)
  return response
}

const [, robots, sitemap, resume] = await Promise.all([
  check('/', 'text/html').then((response) => response.body.cancel()),
  check('/robots.txt', 'text/plain').then((response) => response.text()),
  check('/sitemap.xml', 'application/xml').then((response) => response.text()),
  check('/resume/aakshat-agarwal.pdf', 'application/pdf')
    .then((response) => response.arrayBuffer()),
])

assert.ok(robots.includes(`Sitemap: ${new URL('/sitemap.xml', site)}`))
assert.equal(new TextDecoder().decode(resume.slice(0, 5)), '%PDF-')

const sitemapUrls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url))
assert.ok(sitemapUrls.some((url) => url.href === site.href), 'Sitemap is missing the home page')
const projects = sitemapUrls.filter((url) => url.pathname.startsWith('/projects/'))
assert.ok(projects.length > 0, 'Sitemap is missing project pages')
for (const url of sitemapUrls) {
  assert.equal(url.origin, site.origin, 'Sitemap entries must use the canonical origin')
}
await Promise.all(sitemapUrls.filter(url=>url.pathname!=="/").map(async (url) => {
  const response = await check(url, 'text/html')
  await response.body.cancel()
}))

// The scheduled GitHub runner checks the committed lockfile without installing packages.
if (process.env.GITHUB_ACTIONS === 'true') {
  execFileSync('npm', ['audit','--package-lock-only','--omit=dev','--audit-level=moderate'],{stdio:'inherit'})
}
