'use client'

import { useState } from 'react'
import { track } from '@/lib/analytics'

const steps = [
  { label: 'Discover', title: 'One role, two listings', body: "Two sample feeds list the same Python role at Cedar Lane Labs. Grouping the employer and job title keeps one listing and preserves the applicant's notes.", detail: '2 listings to 1 role to review', action: 'Compare skills' },
  { label: 'Compare', title: 'Check the evidence', body: "The sample candidate lists Python, Flask and SQL. The job also asks for Docker. The missing skill is flagged for review. This comparison does not predict a hiring decision.", detail: 'Matched: Python, Flask, SQL / Check: Docker', action: 'Review follow-up' },
  { label: 'Follow up', title: 'Decide when to follow up', body: "In this example the candidate applied on 3 June through the employer's website. With no response or previous follow-up, the role appears for review seven days later. The applicant decides whether to send a message.", detail: '10 June / Follow-up due', action: 'Start again' },
]

export function NextMoveDemo() {
  const [index, setIndex] = useState(0)
  const step = steps[index]
  return <section id="demo" aria-labelledby="sample-title" className="mt-8 rounded-2xl border border-[var(--color-rule-strong)] bg-[var(--color-paper)] p-6 text-ink sm:p-10">
    <p className="signal-label">Interactive example / Fictional data</p>
    <h2 id="sample-title" className="mt-3 text-2xl font-bold">From job listing to follow-up</h2>
    <ol className="my-6 flex flex-wrap gap-3 text-sm">
      {steps.map((item,i) => <li key={item.label} aria-current={i === index ? 'step' : undefined}
        className={i === index ? 'font-bold underline underline-offset-4' : 'text-ink-muted'}>{i+1}. {item.label}</li>)}
    </ol>
    <div aria-live="polite" aria-atomic="true">
      <h3 className="text-xl font-semibold">{step.title}</h3>
      <p className="mt-3 max-w-2xl leading-relaxed">{step.body}</p>
      <p className="my-5 font-semibold">{step.detail}</p>
    </div>
    <button type="button" className="studio-work-link" onClick={() => {
      if (index === 0) track('demo_start', { project: 'next-move-job-agent' })
      setIndex((index+1) % steps.length)
    }}>{step.action}</button>
  </section>
}
