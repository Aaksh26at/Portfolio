import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { OnlineResume } from '@/components/sections/OnlineResume'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
const title = 'Résumé'
const description = 'Read my résumé or download a PDF with experience, skills and education.'
export const metadata = {
  title, description, alternates: { canonical: '/resume' },
  openGraph: { title, description, url: '/resume', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default async function OnlineResumePage() {
  const { career, profile } = await publicContent()
  return (
    <>
      <Header />
      <main id="main"><OnlineResume career={career} profile={profile} /></main>
      <Footer />
    </>
  )
}
