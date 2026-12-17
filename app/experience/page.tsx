import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Experience } from '@/components/sections/Experience'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
const title = 'Experience'
const description = 'Professional experience building Python automation and internal tools.'
export const metadata = {
  title, description, alternates: { canonical: '/experience' },
  openGraph: { title, description, url: '/experience', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default async function ExperiencePage() {
  const { career } = await publicContent()
  return (
    <>
      <Header />
      <main id="main"><Experience career={career} /></main>
      <Footer />
    </>
  )
}
