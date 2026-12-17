import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Introduction } from '@/components/sections/Introduction'
import { RecruiterBrief } from '@/components/sections/RecruiterBrief'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
export default async function HomePage() {
  const content = await publicContent()
  return <><Header /><main id="main"><Introduction resume={content.career.resume} showTallyDemo={content.projects.some(p => p.published && p.slug === 'kalash-accounts')} profile={content.profile} /><RecruiterBrief career={content.career} location={content.profile.location} /></main><Footer /></>
}
