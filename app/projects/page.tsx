import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SelectedWork } from '@/components/sections/SelectedWork'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
const title = 'Projects'
const description = 'Explore Python projects, software demos and automation case studies.'
export const metadata = {
  title, description, alternates: { canonical: '/projects' },
  openGraph: { title, description, url: '/projects', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default async function SelectedWorkPage() {
  const { projects } = await publicContent()
  // Keep long case studies and private editor fields out of the filter component.
  const cards = projects.filter(p => p.published).map(({
    slug, title, technologies, year, status, category, featured, links, tagline, metrics, keyResult,
  }) => ({slug, title, technologies, year, status, category, featured, links, tagline, metrics, keyResult}))
  return (
    <>
      <Header />
      <main id="main"><SelectedWork projects={cards} /></main>
      <Footer />
    </>
  )
}
