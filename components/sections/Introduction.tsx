import Link from 'next/link'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { ResumeButton } from '@/components/ui/ResumeButton'
import { defaultContent, type SiteContent } from '@/lib/admin-content'

export function Introduction({ resume, profile = defaultContent.profile, showTallyDemo }: {
  resume?: string
  showTallyDemo: boolean
  profile?: SiteContent['profile']
}) {
  return (
    <section id="home" aria-labelledby="intro-title" className="studio-intro">
      <div className="container-page studio-layout">
        <div>
          <p className="studio-byline">{profile.name} / {profile.role} · {profile.location}</p>
          <h1 id="intro-title">{profile.heading} <em>{profile.headingAccent}</em></h1>
          <p className="studio-summary">{profile.introduction}</p>
          {showTallyDemo && <Link href="/projects/kalash-accounts#demo" className="case-link mobile-demo">Watch the voucher demo <ArrowUpRight size={16} /></Link>}
          <div className="studio-actions">
            <a className="studio-work-link" href="/projects">Explore projects <ArrowDownRight size={17} /></a>
            <ResumeButton override={resume} label="Download résumé" />
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a className="case-link" href="/contact#role-enquiry">Discuss a role <ArrowUpRight size={16} aria-hidden="true" /></a>
            <a className="case-link" href="/contact#project-enquiry">Discuss an automation project <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <p className="studio-availability">{profile.availability}</p>
        </div>
        {showTallyDemo && (
          <aside className="voucher-feature" aria-labelledby="featured-case">
            <p className="voucher-caption">Featured project</p>
            <h2 id="featured-case">Kalash Accounts</h2>
            <figure className="voucher-sheet">
              <figcaption>Sample payment voucher <span>DEMO-042</span></figcaption>
              <p>Office stationery</p>
              <table aria-label="Sample ledger entries">
                <thead><tr><th>Ledger</th><th>Debit</th><th>Credit</th></tr></thead>
                <tbody>
                  <tr><th>Stationery expense</th><td>₹1,250</td><td>—</td></tr>
                  <tr><th>Bank account</th><td>—</td><td>₹1,250</td></tr>
                </tbody>
              </table>
            </figure>
            <Link href="/projects/kalash-accounts#demo">Explore the voucher demo <ArrowUpRight size={18} /></Link>
          </aside>
        )}
      </div>
    </section>
  )
}
