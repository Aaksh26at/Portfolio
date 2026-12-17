import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Contact } from '@/components/sections/Contact'
import { publicContent } from '@/lib/admin-store'

export const dynamic = 'force-dynamic'
const title = 'Contact'
const description = 'Get in touch about a role or an automation project.'
export const metadata = {
  title, description, alternates: { canonical: '/contact' },
  openGraph: { title, description, url: '/contact', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default async function ContactPage() {
  const { profile } = await publicContent()
  return (
    <>
      <Header />
      <main id="main"><Contact publicContact={{ email: profile.email, phone: profile.phone, location: profile.location }} /></main>
      <Footer />
    </>
  )
}
