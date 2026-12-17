import type { Career } from '@/lib/admin-content'
import { ArrowUpRight } from 'lucide-react'
import { portfolio } from '@/data/portfolio'
import { ResumeButton } from '@/components/ui/ResumeButton'

export function RecruiterBrief({ career, location = portfolio.person.location }: { career: Career; location?: string }) {
  const currentRole = career.experience[0]
  return (
    <section aria-labelledby="recruiter-heading" className="recruiter-section">
      <div className="container-page">
        <div className="recruiter-brief">
          <div className="recruiter-overview">
            <p className="section-kicker">For recruiters</p>
            <h2 id="recruiter-heading">Experience at a glance.</h2>
            <p>{career.summary}</p>
            <div className="recruiter-actions">
              <ResumeButton override={career.resume} variant="primary" label="Download résumé" />
              <a href="/contact#role-enquiry" className="case-link">Discuss a role<ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <dl className="recruiter-facts">
            <div>
              <dt>Looking for</dt>
              <dd><ul>{career.roles.map(role => <li key={role}>{role}</li>)}</ul></dd>
            </div>
            <div>
              <dt>Current experience</dt>
              <dd>{currentRole.role} at {currentRole.organisation}<span>{currentRole.period}</span><a href="/experience" className="case-link">View experience →</a></dd>
            </div>
            <div>
              <dt>Core skills</dt>
              <dd>{career.core}<span><a className="case-link" href="/skills">View skills →</a></span></dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{location}<span>Open to relocation anywhere in India</span></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
