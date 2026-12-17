import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Background } from '@/components/sections/Background'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
const title = 'About'
const description = 'Education, certifications and the story behind my automation work.'
export const metadata = {
  title, description, alternates: { canonical: '/about' },
  openGraph: { title, description, url: '/about', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default async function BackgroundPage() {
  const { career, profile } = await publicContent()
  return (
    <>
      <Header />
      <main id="main"><Background career={career} about={profile.about} /></main>
      <Footer />
    </>
  )
}
