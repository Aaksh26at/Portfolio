'use client'

import { track } from '@/lib/analytics'
import { useEffect, useState } from 'react'

const stages = [
  {
    title: 'Check Tally connection',
    caption: 'The desktop app requests the list of open companies over HTTP/XML. The operator selects the books for this import.',
    rows: [['Transport', 'TallyPrime · HTTP/XML'], ['Company returned', 'Demo Trading Co.'], ['Connection result', 'Ready to read ledgers']],
  },
  {
    title: 'Read the bank statement',
    caption: 'A payment appears as a withdrawal on the statement. The operator checks the narration and selects the stationery expense ledger.',
    rows: [['Bank reference', 'DEMO-042'], ['Narration', 'Office stationery'], ['Withdrawal', '₹1,250.00']],
  },
  {
    title: 'Review the payment voucher',
    caption: 'The preview shows both ledger entries. The operator checks the amount, company and duplicate result before approving the import.',
    rows: [['Debit · Stationery expense', '₹1,250.00'], ['Credit · Bank account', '₹1,250.00'], ['Duplicate check', 'No match in sample books']],
  },
  {
    title: 'Read the import result',
    caption: 'After approval, the desktop app submits the voucher and reads the counts returned by Tally. This sample response records one created voucher.',
    rows: [['Reference', 'DEMO-042'], ['Vouchers created', '1'], ['Import errors', '0']],
  },
]

const secondsPerStage = 12
const duration = stages.length * secondsPerStage

export function KalashWalkthrough() {
  const [elapsed, setElapsed] = useState(0)
  const [playing, setPlaying] = useState(false)
  const index = Math.min(Math.floor(elapsed / secondsPerStage), stages.length - 1)
  const stage = stages[index]
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setElapsed(time => Math.min(duration, time + 1)), 1000)
    return () => window.clearInterval(timer)
  }, [playing])
  useEffect(() => {
    if (elapsed === duration) setPlaying(false)
  }, [elapsed])

  function togglePlayback() {
    if (!playing && (elapsed === 0 || elapsed === duration)) track('demo_start', { project: 'kalash-accounts' })
    if (elapsed === duration) setElapsed(0)
    setPlaying(!playing)
  }

  return (
    <section id="demo" aria-labelledby="demo-title" className="mt-8 rounded-[var(--radius-card)] border border-[var(--color-rule-strong)] bg-[var(--color-paper)] p-5 sm:p-8">
      <h2 id="demo-title" className="text-2xl font-semibold">From bank payment to Tally voucher</h2>
      <p className="mt-2 text-sm">48-second workflow simulation using fictional records. All steps run in your browser.</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="font-mono text-xs">Step {index + 1} of {stages.length}</p>
          <h3 className="mt-2 text-xl font-semibold">{stage.title}</h3>
          <p className="mt-2">{stage.caption}</p>
        </div>
        <dl className="rounded-lg bg-[var(--color-paper-2)] px-4">
          {stage.rows.map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2 border-b border-[var(--color-rule)] py-3 last:border-0">
              <dt>{label}</dt><dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="button" onClick={togglePlayback} className="min-h-11 rounded-md bg-[var(--color-ink)] px-4 text-[var(--color-paper)]">
          {playing ? 'Pause' : elapsed === duration ? 'Replay demo' : elapsed ? 'Resume demo' : 'Play demo'}
        </button>
        <label className="flex grow items-center gap-3">
          <span className="sr-only">Demo playback position in seconds</span>
          <input type="range" min={0} max={duration} value={elapsed} onChange={event => setElapsed(Number(event.target.value))} className="min-w-0 grow" />
          <span aria-hidden="true" className="font-mono text-xs">{elapsed}s / {duration}s</span>
        </label>
      </div>
    </section>
  )
}
