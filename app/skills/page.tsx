import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Skills } from '@/components/sections/Skills'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
const title = 'Skills'
const description = 'Technical skills in Python, SQL, APIs, automation and data analysis.'
export const metadata = {
  title, description, alternates: { canonical: '/skills' },
  openGraph: { title, description, url: '/skills', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default async function SkillsPage() {
  const { career } = await publicContent()
  return (
    <>
      <Header />
      <main id="main"><Skills career={career} /></main>
      <Footer />
    </>
  )
}
