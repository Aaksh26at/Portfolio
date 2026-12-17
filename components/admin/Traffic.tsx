'use client'
import { useEffect, useState } from 'react'
import type { Daily, Metric } from '@/lib/metrics'

export function Traffic({token,onToken}:{token:string;onToken:(value:string)=>void}) {
  const [data,setData] = useState<{days:string[];rows:Daily[]} | null>(null)
  const [period,setPeriod] = useState(7)
  const [error,setError] = useState('')
  const [refresh,setRefresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setError('')
    setData(null)
    fetch('/api/admin/metrics',{cache:'no-store', signal:controller.signal})
      .then(async response => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Unable to load analytics.')
        if (!controller.signal.aborted) setData(result)
      }).catch(e => { if (!controller.signal.aborted) setError(e.message) })
    return () => controller.abort()
  },[refresh])
  const days = data?.days.slice(-period) || []
  const rows = data?.rows.filter(r => days.includes(r.day)) || []
  const total = (...names: Metric[]) => rows.reduce((sum,r) => names.includes(r.metric) ? sum+r.hits : sum,0)
  const views = days.map(day => rows.reduce((sum,r) =>
    r.day===day && (r.metric==='home'||r.metric==='case') ? sum+r.hits : sum,0))
  const max = Math.max(1,...views)
  return <div className="career-list">
    <div className="career-tools">
      <strong>Through today · India time</strong>
      {[7,30].map(n=><button key={n} aria-pressed={n===period} onClick={()=>setPeriod(n)}>{n} days</button>)}
      <button onClick={()=>setRefresh(refresh+1)}>Refresh</button>
    </div>
    {error ? <p role="alert">{error}</p> : !data ? <p role="status">Loading activity…</p> : <>
      <div className="admin-stats">{[
        ['Page views',total('home','case')],['Sessions',total('session')],['Enquiries',total('project','hiring','other')]
      ].map(([label,n])=><div key={label}><span>{label}</span><strong>{n}</strong></div>)}</div>
      <section className="admin-card">
        <h2>Daily page views</h2>
        {!rows.length && <p>No activity recorded for these dates. Tracking begins when this version goes live.</p>}
        <div className="traffic-bars">{days.map((day,i)=><div key={day} title={day+' · '+views[i]+' views'}>
          <span style={{height:100*views[i]/max+'%'}} />
        </div>)}</div>
        <div className="traffic-row"><time>{days[0]}</time><time>{days[days.length-1]}</time></div>
        <details><summary>View daily totals</summary>{days.map((day,i)=><div className="traffic-row" key={day}><time>{day}</time><b>{views[i]}</b></div>)}</details>
      </section>
      <div className="admin-settings-grid">
        <section className="admin-card"><h2>Visitor actions</h2>
          {Object.entries({'Home views':total('home'),'Case study views':total('case'),'Résumé clicks':total('resume'),'Demo starts':total('demo')}).map(([k,n])=><div key={k} className="traffic-row">{k}<b>{n}</b></div>)}
        </section>
        <section className="admin-card"><h2>Accepted enquiries</h2>
          {Object.entries({'Hiring':total('hiring'),'Freelance projects':total('project'),'Other':total('other')}).map(([k,n])=><div key={k} className="traffic-row">{k}<b>{n}</b></div>)}
        </section>
      </div>
      <p className="admin-muted">These estimates use daily totals. A tab starts a new session after 30 minutes without page views. Repeat visits and automated traffic can affect counts. The charts exclude admin pages and do not import GA4 history.</p>
    </>}
    <section className="admin-card"><h2>Google Search Console</h2>
      <p>Use the property https://www.aakshat.in/ and submit sitemap.xml after Google verifies ownership.</p>
      <label className="block my-4">Google verification tag or token
        <input type="text" value={token} autoComplete="off" maxLength={300} onChange={e=>{
          const raw=e.target.value.trim()
          const match=raw.match(/^<meta\s+[^>]*name=["']google-site-verification["'][^>]*content=["']([\w-]+)["']/i)
          onToken(match?.[1] || raw)
        }} />
      </label>
      <p className="admin-muted">Choose HTML tag in Google, paste the public tag above and save changes. Then return to Google and click Verify. Keep the token in place after verification.</p>
      <div className="studio-toolbar">
        <a className="admin-secondary" href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fwww.aakshat.in%2F" target="_blank" rel="noreferrer">Open Search Console</a>
        <a className="admin-secondary" href="/sitemap.xml" target="_blank" rel="noreferrer">View sitemap</a>
      </div>
    </section>
  </div>
}
