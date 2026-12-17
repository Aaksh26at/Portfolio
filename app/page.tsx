import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Introduction } from '@/components/sections/Introduction'
import { RecruiterBrief } from '@/components/sections/RecruiterBrief'
import { SelectedWork } from '@/components/sections/SelectedWork'
import { Skills } from '@/components/sections/Skills'
import { Experience } from '@/components/sections/Experience'
import { Background } from '@/components/sections/Background'
import { Contact } from '@/components/sections/Contact'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
export default async function HomePage() {
  const content = await publicContent()
  // Keep long case studies and private editor fields out of the filter component.
  const cards = content.projects.filter(p => p.published).map(({
    slug, title, technologies, year, status, category, featured, links, tagline, metrics, keyResult,
  }) => ({slug, title, technologies, year, status, category, featured, links, tagline, metrics, keyResult}))
  return <><Header /><main id="main"><Introduction resume={content.career.resume} showTallyDemo={content.projects.some(p => p.published && p.slug === 'kalash-accounts')} profile={content.profile} /><SelectedWork projects={cards} /><RecruiterBrief career={content.career} location={content.profile.location} /><Experience career={content.career} /><Skills career={content.career} /><Background career={content.career} about={content.profile.about} /><Contact publicContact={{ email: content.profile.email, phone: content.profile.phone, location: content.profile.location }} /></main><Footer /></>
}
