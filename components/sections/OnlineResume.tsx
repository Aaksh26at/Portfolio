import type { SiteContent } from '@/lib/admin-content'
import { ResumeButton } from '@/components/ui/ResumeButton'

export function OnlineResume({ career, profile }: Pick<SiteContent, 'career' | 'profile'>) {
  return (
    <article className="section surface surface--paper">
      <div className="container-page">
        <div className="mx-auto max-w-3xl space-y-9">
          <header className="space-y-4">
            <p className="section-kicker">Résumé</p>
            <h1 className="background-title">{profile.name}</h1>
            <p>{profile.role} · {profile.location}</p>
            <p className="leading-relaxed text-ink-muted">{career.summary}</p>
            <div className="flex flex-wrap items-center gap-6">
              <ResumeButton override={career.resume} variant="primary" label="Download résumé" />
              <a href="/contact#role-enquiry" className="case-link">Discuss a role →</a>
            </div>
          </header>
          <section className="border-t border-[var(--color-rule)] pt-6">
            <h2 className="mb-4 text-2xl font-semibold">Core skills</h2>
            <p>{career.core}</p>
          </section>
          <section className="space-y-5 border-t border-[var(--color-rule)] pt-6">
            <h2 className="text-2xl font-semibold">Experience</h2>
            {career.experience.map(job => (
              <div key={job.organisation + job.period}>
                <h3 className="text-lg font-semibold">{job.role} · {job.organisation}</h3>
                <p className="text-sm text-ink-muted">{job.period} · {job.location}</p>
                <ul className="mt-3 list-disc space-y-2 pl-5">{job.highlights.map(line => <li key={line}>{line}</li>)}</ul>
              </div>
            ))}
            <a className="case-link" href="/projects">Explore projects →</a>
          </section>
          <section className="space-y-4 border-t border-[var(--color-rule)] pt-6">
            <h2 className="text-2xl font-semibold">Education</h2>
            {career.education.map(item => <div key={item.degree}>
              <h3 className="font-semibold">{item.degree}</h3>
              <p>{item.institution} · {item.period}</p>
            </div>)}
          </section>
        </div>
      </div>
    </article>
  )
}
