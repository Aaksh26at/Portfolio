'use client'
import { visibleMessages } from '@/lib/admin-inbox'
import { CareerEditor } from './CareerEditor'
import { Security } from './Security'
import { Traffic } from './Traffic'
import { ResumeUpload } from './ResumeUpload'
import { ChartColumn, GraduationCap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LayoutDashboard, UserRound, FolderKanban, Inbox, Settings2, LogOut, Save, Plus, Loader2, ExternalLink, Check, AlertCircle, ChevronDown, Eye, EyeOff, Copy, Download } from 'lucide-react'
import { type SiteContent, type ManagedProject } from '@/lib/admin-content'
import type { InboxMessage } from '@/lib/admin-store'

type Tab = 'Analytics' | 'Career' | 'Overview' | 'Profile' | 'Projects' | 'Inbox' | 'Settings'
const navigation = [{ name: 'Overview', icon: LayoutDashboard }, { name: 'Profile', icon: UserRound }, { name: 'Career', icon: GraduationCap }, { name: 'Projects', icon: FolderKanban }, { name: 'Inbox', icon: Inbox }, { name: 'Analytics', icon: ChartColumn }, { name: 'Settings', icon: Settings2 }] as const
const profileLabels: Record<keyof SiteContent['profile'], string> = { name: 'Full name', role: 'Professional role', location: 'Location', email: 'Public email', phone: 'Public phone', availability: 'Availability', heading: 'Hero headline', headingAccent: 'Hero second line', introduction: 'Introduction', about: 'About you' }

async function api(path: string, init?: RequestInit) {
  const response = await fetch('/api/admin/' + path, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers }, cache: 'no-store' })
  const result = await response.json()
  if (!response.ok) throw new Error(response.status === 401 ? 'Your session has expired. Reload to sign in again.' : result.error || 'Request failed.')
  return result
}
export function AdminDashboard({ emailConfigured, analyticsConfigured }: { emailConfigured: boolean; analyticsConfigured: boolean }) {
  const [query, search] = useState('')
  const [projectFilter, showProjects] = useState('All')
  const [messageQuery, searchMessages] = useState('')
  const saved = useRef<SiteContent | null>(null)
  function resetSearch() { search(''); showProjects('All') }
  const router = useRouter()
  const latestContent = useRef<SiteContent | null>(null)
  const [tab, setTab] = useState<Tab>('Overview'), [content, setContent] = useState<SiteContent | null>(null), [revision, setRevision] = useState(0)
  const [messages, setMessages] = useState<InboxMessage[]>([]), [messagesLoaded, setMessagesLoaded] = useState(false), [inboxError, setInboxError] = useState('')
  const [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState(''), [savedAt, setSavedAt] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null), [filter, setFilter] = useState('active'), [selected, setSelected] = useState<string | null>(null), [messageBusy, setMessageBusy] = useState(false)
  const [syncResult, setSyncResult] = useState<{ completed_at: string; added: number; deferred: number } | null>(null)
  useEffect(() => {
    if (tab !== 'Projects') return
    let active = true
    api('github-sync').then(result => {
      if (active) setSyncResult(previous => previous && (!result || previous.completed_at > result.completed_at) ? previous : result)
    }).catch(e => { if (active) setError(e.message) })
    return () => { active = false }
  }, [tab])

  async function syncNow() {
    if (busy || dirty) return
    const before = latestContent.current
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await api('github-sync', { method: 'POST' })
      setSyncResult(result)
      const current = await api('content')
      if (latestContent.current === before) {
        saved.current = latestContent.current = current.content
        setContent(current.content)
        setRevision(current.revision)
        setSavedAt(current.updated_at)
      } else {
        setNotice('You edited the portfolio during sync. Reload after preserving your changes to see imported drafts.')
      }
    } catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  async function loadContent() {
    setError('')
    try { const result = await api('content'); saved.current = latestContent.current = result.content; setContent(result.content); setRevision(result.revision); setSavedAt(result.updated_at); setDirty(false) }
    catch (e) { setError((e as Error).message) }
  }
  async function loadMessages() {
    setInboxError('')
    try { const result = await api('messages'); setMessages(result.messages); setMessagesLoaded(true) }
    catch (e) { setInboxError((e as Error).message) }
  }
  useEffect(() => { void loadContent(); void loadMessages() }, [])
  useEffect(() => { const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault() }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn) }, [dirty])
  function edit(next: SiteContent) { latestContent.current = next; setContent(next); setDirty(JSON.stringify(saved.current) !== JSON.stringify(next)); setNotice(''); setError('') }
  async function save() {
    if (!content || busy) return
    setBusy(true); setError(''); setNotice('')
    try { const result = await api('content', { method: 'PUT', body: JSON.stringify({ content, revision }) }); setRevision(result.revision); setSavedAt(result.updated_at); saved.current = content; const unchanged = latestContent.current === content; setDirty(!unchanged); setNotice(unchanged ? 'Changes published. Your public portfolio is up to date.' : 'Earlier edits published. You have additional changes to save.') }
    catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  function patchProject(index: number, fields: Partial<ManagedProject>) {
    if (!content) return
    edit({ ...content, projects: content.projects.map((p, i) => i === index ? { ...p, ...fields } : p) })
  }
  function addProject() {
    if (!content || content.projects.length >= 30) return
    let slug = 'new-project'; let n = 2
    while (content.projects.some(p => p.slug === slug)) slug = `new-project-${n++}`
    const project: ManagedProject = { slug, title: 'New project', year: String(new Date().getFullYear()), status: 'building', featured: false, published: false, category: 'Automation', tagline: '', description: '', problem: '', approach: '', keyResult: '', technologies: [], achievements: [], caseStudy: [], metrics: [], links: {}, accent: 'blue' }
    edit({ ...content, projects: [...content.projects, project] }); resetSearch(); setExpanded(slug); setTab('Projects')
  }
  async function updateMessage(id: string, status: InboxMessage['status']) {
    setMessageBusy(true); setInboxError('')
    try { await api('messages', { method: 'PATCH', body: JSON.stringify({ id, status }) }); if (status === 'archived' || filter === 'archived') setSelected(null); setMessages(items => items.map(m => m.id === id ? { ...m, status } : m)) }
    catch (e) { setInboxError((e as Error).message) } finally { setMessageBusy(false) }
  }
  async function logout() { if (busy || (dirty && !confirm("Sign out and lose your unsaved edits?"))) return; try { await api('logout', { method: 'POST', body: '{}' }); router.refresh() } catch { setError('Unable to sign out. Please retry.') } }
  function exportContent() {
    if (!content) return
    const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'portfolio-content-backup.json'; a.click(); URL.revokeObjectURL(url)
  }
  const unread = messages.filter(m => m.status === 'new').length
  const shownMessages = visibleMessages(messages, filter, messageQuery)
  const activeMessage = messages.find(m => m.id === selected)
  const matches = (p: ManagedProject) => [p.title,p.slug,p.category,...p.technologies].join(' ').toLowerCase().includes(query.trim().toLowerCase()) &&
    (projectFilter === 'All' || (projectFilter === 'Published' ? p.published : projectFilter === 'Featured' ? p.featured : !p.published))
  return <div className="admin-shell"><aside className="admin-sidebar"><a href="/admin" className="admin-wordmark">aa<span>.</span><small>Portfolio studio</small></a><p className="admin-nav-label">WORKSPACE</p><nav aria-label="Admin sections">{navigation.map(({ name, icon: Icon }) => <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => { setTab(name); setNotice('') }}><Icon size={19} />{name}{name === 'Inbox' && unread > 0 && <span className="admin-count">{unread}</span>}</button>)}</nav><div className="admin-sidebar-bottom"><a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={17} />View portfolio</a><button onClick={logout}><LogOut size={17} />Sign out</button><div className="admin-owner"><span>AA</span><div><strong>{content?.profile.name || 'Aakshat Agarwal'}</strong><small>Portfolio owner</small></div></div></div></aside><div className="admin-workspace"><header className="admin-topbar"><p>Workspace <span>/</span> <strong>{tab}</strong></p><div><span className={`admin-save-state ${dirty ? 'is-dirty' : ''}`}>{dirty ? 'Unsaved changes' : savedAt ? 'All changes saved' : 'Ready to edit'}</span>{dirty && <button className="admin-secondary" disabled={busy} onClick={() => {
      if (saved.current && confirm('Discard unsaved edits across all sections?')) {
        latestContent.current = saved.current
        setContent(saved.current); setDirty(false); setError(''); setNotice('Changes discarded.'); setExpanded(null)
      }
    }}>Discard</button>}<button className="admin-primary" onClick={save} disabled={!dirty || busy || !content}>{busy ? <Loader2 size={16} className="admin-spin" /> : <Save size={16} />}{busy ? 'Publishing…' : 'Save changes'}</button></div></header><main id="main" className="admin-main"><div className="admin-page-heading"><div><p className="admin-eyebrow">PORTFOLIO STUDIO</p><h1>{tab === 'Overview' ? 'Portfolio overview' : tab === 'Analytics' ? 'Visitor analytics' : tab === 'Career' ? 'Career and credentials' : tab === 'Profile' ? 'Public profile' : tab === 'Projects' ? 'Project library' : tab === 'Inbox' ? 'Inbox' : 'Settings'}</h1><p>{tab === 'Overview' ? 'Review published work and recent messages.' : tab === 'Analytics' ? 'Track visits, project interest and enquiries.' : tab === 'Career' ? 'Manage your resume, experience, skills and qualifications.' : tab === 'Profile' ? 'Update the introduction and contact details visitors see.' : tab === 'Projects' ? 'Edit case studies, choose featured work, and control what is published.' : tab === 'Inbox' ? 'Messages submitted through your portfolio contact form.' : 'Your connections, security, and useful shortcuts.'}</p></div>{tab === 'Projects' && <button className="admin-primary" onClick={addProject} disabled={!content || content.projects.length >= 30}><Plus size={17} />Add project</button>}</div>{error && <div className="admin-banner admin-error" role="alert"><AlertCircle size={18} /><span>{error}</span>{!content && <button onClick={loadContent}>Retry</button>}</div>}{notice && <div className="admin-banner admin-success" role="status"><Check size={18} />{notice}</div>}
    {!content && !error && <div className="admin-loading" role="status"><Loader2 className="admin-spin" />Loading your workspace…</div>}
    {dirty && content && saved.current && <section className="studio-review">
      <div><strong>Pending changes</strong><p>{(['profile','career','projects','verification'] as const).filter(k => JSON.stringify(content[k]) !== JSON.stringify(saved.current?.[k])).join(' / ') || 'No differences from saved content'}</p></div>
      <button className="admin-secondary" onClick={exportContent}>Export draft</button>
    </section>}
    {content && tab === 'Overview' && <><Security /><div className="admin-stats"><div><span>Published projects</span><strong>{content.projects.filter(p => p.published).length}</strong><small>Visible on your portfolio</small></div><div><span>Featured work</span><strong>{content.projects.filter(p => p.featured && p.published).length}</strong><small>Highlighted on the homepage</small></div><div><span>New conversations</span><strong>{messagesLoaded ? unread : '—'}</strong><small>Across the latest 100 messages</small></div></div><div className="admin-overview-grid"><section className="admin-card admin-welcome"><span className="admin-eyebrow">PROJECT DRAFTS</span><h2>{content.projects.filter(p => !p.published).length} awaiting review</h2><p>{content.projects.find(p => !p.published)?.title || 'No unpublished projects.'}</p><button className="admin-primary" onClick={() => {search('');showProjects(content.projects.some(p => !p.published) ? 'Drafts' : 'All');setExpanded(null);setTab('Projects')}}>Review projects</button><div className="admin-welcome-art" aria-hidden="true"><span /><span /><span /></div></section><section className="admin-card"><div className="admin-card-heading"><h2>Workspace health</h2><span className="admin-badge">Revision {revision}</span></div><ul className="admin-health"><li><span>Content storage</span><strong>Supabase</strong></li><li><span>Contact emails</span><strong>{emailConfigured ? 'Configured' : 'Setup needed'}</strong></li><li><span>Visitor analytics</span><strong>{analyticsConfigured ? 'GA4 configured' : 'Not configured'}</strong></li><li><span>Last content update</span><strong>{savedAt ? new Date(savedAt).toLocaleDateString('en-IN') : 'Built-in content'}</strong></li></ul><p className="admin-muted">Open Analytics to see recent visits, demo starts and enquiries.</p></section></div><section className="admin-card"><div className="admin-card-heading"><h2>Recent conversations</h2><button className="admin-text-button" onClick={() => setTab('Inbox')}>Open inbox</button></div>{inboxError ? <p className="admin-error">{inboxError}</p> : !messagesLoaded ? <p className="admin-muted">Loading messages…</p> : messages.length === 0 ? <div className="admin-empty"><Inbox size={26} /><h3>Your next conversation starts here.</h3><p>New contact-form messages will appear after inbox storage is connected. Earlier emails stay in your email inbox.</p></div> : messages.slice(0,3).map(m => <button className="admin-message-row" key={m.id} onClick={() => { setTab('Inbox'); setFilter('all'); searchMessages(''); setSelected(m.id) }}><span className="admin-avatar">{m.name.slice(0,1)}</span><span><strong>{m.subject}</strong><small>{m.name} · {new Date(m.created_at).toLocaleDateString('en-IN')}</small></span><span className="admin-badge">{m.status}</span></button>)}</section></>}
    {content && tab === 'Analytics' && <Traffic token={content.verification || ''} onToken={verification=>edit({...content,verification})} />}
    {content && tab === 'Career' && <ResumeUpload value={content.career.resume} onChange={resume=>{
      const current = latestContent.current
      if (current) edit({...current,career:{...current.career,resume}})
    }}/>}
    {content && tab === 'Career' && <CareerEditor value={content.career} onChange={career => edit({...content,career})}/>}
    {content && tab === 'Profile' && <section className="admin-card"><div className="admin-card-heading"><h2>Public profile</h2><span className="admin-muted">Published when you save</span></div><div className="admin-form-grid">{(Object.keys(profileLabels) as (keyof SiteContent['profile'])[]).map(key => <label key={key} className={['about','introduction'].includes(key) ? 'admin-full' : ''}><span>{profileLabels[key]}</span>{['about','introduction'].includes(key) ? <textarea rows={key === 'about' ? 7 : 4} value={content.profile[key]} onChange={e => edit({ ...content, profile: { ...content.profile, [key]: e.target.value } })} maxLength={key === 'about' ? 10000 : 3000} /> : <input type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} value={content.profile[key]} onChange={e => edit({ ...content, profile: { ...content.profile, [key]: e.target.value } })} maxLength={300} />}</label>)}</div><p className="admin-muted">Separate about paragraphs with an empty line. These are public details; keep private credentials out of your content.</p></section>}
    {content && tab === 'Projects' && <div className="admin-project-list">
      <section className="admin-card">
        <button type="button" className="admin-secondary" disabled={busy || dirty} onClick={syncNow}>Sync GitHub now</button>
        {dirty && <p>Save your edits before syncing.</p>}
        <p role="status">{syncResult && <>Last sync {new Date(syncResult.completed_at).toLocaleString()}. {syncResult.added ? `Drafts added: ${syncResult.added}.` : syncResult.deferred ? 'No drafts added.' : 'All tagged projects are up to date.'} {syncResult.deferred > 0 && `At project limit. Deferred: ${syncResult.deferred}.`}</>}</p>
      </section>
      <div className="studio-toolbar">
        <input className="studio-search" type="search" aria-label="Search projects" placeholder="Search titles, categories or tools" value={query} onChange={e => {search(e.target.value); setExpanded(null)}}/>
        <div className="admin-filter">{['All','Published','Drafts','Featured'].map(f => <button key={f} aria-pressed={projectFilter === f} onClick={() => {showProjects(f);setExpanded(null)}}>{f}</button>)}</div>
      </div>
      {!content.projects.some(matches) && <p role="status">No matching projects. <button onClick={resetSearch}>Clear filters</button></p>}
      {content.projects.map((p,index) => (matches(p) || expanded === p.slug) && <section className="admin-card admin-project" key={index}><button className="admin-project-toggle" aria-expanded={expanded === p.slug} onClick={() => setExpanded(expanded === p.slug ? null : p.slug)}><span className="admin-project-icon"><FolderKanban size={21} /></span><span><strong>{p.title}</strong><small>{p.category} · {p.year}</small></span><span className={`admin-badge ${p.published ? '' : 'admin-badge-draft'}`}>{p.published ? 'Published' : 'Draft'}</span>{p.featured && <span className="admin-badge admin-featured">Featured</span>}<ChevronDown size={18} /></button>{expanded === p.slug && <div className="admin-project-editor"><div className="admin-toggle-row"><label><input type="checkbox" checked={p.published} onChange={e => patchProject(index,{ published: e.target.checked })} />{p.published ? <Eye size={16} /> : <EyeOff size={16} />}Publish project</label><label><input type="checkbox" checked={p.featured} onChange={e => patchProject(index,{ featured: e.target.checked })} />Feature on homepage</label></div><div className="admin-form-grid"><label><span>Project title</span><input value={p.title} onChange={e => patchProject(index,{ title: e.target.value })} maxLength={180} /></label><label><span>URL slug</span><input value={p.slug} onChange={e => { patchProject(index,{ slug: e.target.value }); setExpanded(e.target.value) }} maxLength={80} /><small>Changing this changes the case-study URL.</small></label><label><span>Year</span><input value={p.year} onChange={e => patchProject(index,{ year: e.target.value })} maxLength={20} /></label><label><span>Category</span><select value={p.category} onChange={e => patchProject(index,{ category: e.target.value as ManagedProject['category'] })}><option>Automation</option><option>AI & web</option><option>Data science</option></select></label><label><span>Project status</span><select value={p.status} onChange={e => patchProject(index,{ status: e.target.value as ManagedProject['status'] })}><option value="shipped">Shipped</option><option value="building">Building</option></select></label><label><span>Technologies · comma separated</span><input value={p.technologies.join(', ')} onChange={e => patchProject(index,{ technologies: e.target.value.split(',').map(v => v.trim()) })} /></label>{(['tagline','description','problem','approach','keyResult'] as const).map(field => <label className="admin-full" key={field}><span>{{ tagline: 'Card tagline', description: 'Description', problem: 'The problem', approach: 'Your approach', keyResult: 'Key result · use verified evidence' }[field]}</span><textarea rows={field === 'tagline' || field === 'keyResult' ? 2 : 4} value={p[field]} onChange={e => patchProject(index,{ [field]: e.target.value })} maxLength={field === 'problem' || field === 'approach' ? 10000 : field === 'description' ? 5000 : field === 'keyResult' ? 1500 : 1000} /></label>)}<label><span>Source code URL · optional</span><input type="url" value={p.links.github || ''} onChange={e => patchProject(index,{ links: { ...p.links, github: e.target.value } })} placeholder="https://github.com/…" /></label><label><span>Live demo URL · optional</span><input type="url" value={p.links.demo || ''} onChange={e => patchProject(index,{ links: { ...p.links, demo: e.target.value } })} placeholder="https://…" /></label><label className="admin-full"><span>Achievements · one per line</span><textarea rows={4} value={p.achievements.join('\n')} onChange={e => patchProject(index,{ achievements: e.target.value.split('\n') })} /></label></div><div className="admin-card-heading"><h3>Verified project metrics</h3><button className="admin-text-button" onClick={() => patchProject(index,{ metrics: [...p.metrics, { value: '', label: '' }] })} disabled={p.metrics.length >= 10}><Plus size={15} />Add metric</button></div>{p.metrics.map((m,mi) => <div className="admin-case-section" key={mi}><div className="admin-form-grid"><label><span>Value</span><input value={m.value} maxLength={60} onChange={e => patchProject(index,{ metrics: p.metrics.map((v,i) => i === mi ? { ...v, value: e.target.value } : v) })} /></label><label><span>Label</span><input value={m.label} maxLength={150} onChange={e => patchProject(index,{ metrics: p.metrics.map((v,i) => i === mi ? { ...v, label: e.target.value } : v) })} /></label></div><button className="admin-text-button" onClick={() => patchProject(index,{ metrics: p.metrics.filter((_,i) => i !== mi) })}>Remove metric</button></div>)}<div className="admin-card-heading"><h3>Case-study sections</h3><button className="admin-text-button" onClick={() => patchProject(index,{ caseStudy: [...p.caseStudy, { heading: '', body: '' }] })} disabled={p.caseStudy.length >= 20}><Plus size={15} />Add section</button></div>{p.caseStudy.map((c,ci) => <div className="admin-case-section" key={ci}><label><span>Section heading</span><input value={c.heading} maxLength={180} onChange={e => patchProject(index,{ caseStudy: p.caseStudy.map((v,i) => i === ci ? { ...v, heading: e.target.value } : v) })} /></label><label><span>Section text</span><textarea rows={4} value={c.body} maxLength={10000} onChange={e => patchProject(index,{ caseStudy: p.caseStudy.map((v,i) => i === ci ? { ...v, body: e.target.value } : v) })} /></label><button className="admin-text-button" onClick={() => patchProject(index,{ caseStudy: p.caseStudy.filter((_,i) => i !== ci) })}>Remove section</button></div>)}<div className="admin-project-actions"><button className="admin-secondary" onClick={() => { const copy = { ...structuredClone(p), githubRepoId: undefined, title: p.title.slice(0,173) + ' (copy)', slug: (p.slug.slice(0,64).replace(/-+$/, '') || 'project') + '-copy-' + Date.now().toString(36), published: false, featured: false }; edit({ ...content, projects: [...content.projects,copy] }); resetSearch(); setExpanded(copy.slug) }} disabled={content.projects.length >= 30}><Copy size={15} />Duplicate as draft</button><button className="admin-text-button" onClick={() => { if (window.confirm('Remove this project from the editor? This takes effect when you save changes.')) edit({ ...content, projects: content.projects.filter((_,i) => i !== index) }) }}>Remove project</button></div></div>}</section>)}</div>}
    {tab === 'Inbox' && <><input type="search" className="studio-search" aria-label="Search inbox" placeholder="Search names, emails and messages" value={messageQuery} onChange={e => {searchMessages(e.target.value); setSelected(null)}} /><div className="admin-inbox-toolbar"><div className="admin-filter" role="group" aria-label="Filter messages">{['active','new','archived','all'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => {setFilter(f);setSelected(null)}}>{f === 'active' ? 'Active' : f === 'new' ? 'Unread' : f === 'archived' ? 'Archived' : 'All messages'}</button>)}</div><button className="admin-secondary" onClick={loadMessages}>Refresh inbox</button></div>{inboxError && <p className="admin-error" role="alert">{inboxError}</p>}<div className="admin-inbox-grid"><section className="admin-card admin-message-list">{shownMessages.length === 0 ? <div className="admin-empty"><Inbox size={28} /><h3>{messagesLoaded ? 'No messages here yet.' : 'Loading your inbox…'}</h3><p>Only messages captured after admin storage is enabled appear here. Earlier messages are in your email inbox.</p></div> : shownMessages.map(m => <button key={m.id} className={`admin-message-row ${selected === m.id ? 'is-selected' : ''}`} onClick={() => { setSelected(m.id); if (m.status === 'new') void updateMessage(m.id,'read') }}><span className="admin-avatar">{m.name.slice(0,1)}</span><span><strong>{m.subject}</strong><small>{m.name} · {new Date(m.created_at).toLocaleDateString('en-IN')}</small></span><span className="admin-badge">{m.status}</span></button>)}</section><section className="admin-card admin-message-detail">{activeMessage ? <><span className="admin-eyebrow">{new Date(activeMessage.created_at).toLocaleString('en-IN')}</span><h2>{activeMessage.subject}</h2><p><strong>{activeMessage.name}</strong><br /><a href={`mailto:${activeMessage.email}`}>{activeMessage.email}</a></p><p className="admin-message-body">{activeMessage.message}</p><p className="admin-muted">Email notification: {activeMessage.delivery.replace(/_/g,' ')}</p><div className="admin-message-actions"><a className="admin-primary" href={`mailto:${activeMessage.email}?subject=${encodeURIComponent('Re: ' + activeMessage.subject)}`}>Reply by email</a><button className="admin-secondary" disabled={messageBusy} onClick={() => updateMessage(activeMessage.id,activeMessage.status === 'archived' ? 'read' : 'archived')}>{activeMessage.status === 'archived' ? 'Restore message' : 'Archive'}</button></div></> : <div className="admin-empty"><Inbox size={28} /><h3>A conversation, at a glance.</h3><p>Select a message to read it and reply.</p></div>}</section></div></>}
    {tab === 'Settings' && <div className="admin-settings-grid"><section className="admin-card"><h2>Connected services</h2><ul className="admin-health"><li><span>Database</span><strong>Supabase · server access only</strong></li><li><span>Contact emails</span><strong>{emailConfigured ? 'Resend configured' : 'Configuration needed'}</strong></li><li><span>Analytics</span><strong>{analyticsConfigured ? 'Google Analytics configured' : 'Not configured'}</strong></li></ul><div className="admin-shortcuts"><a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Open Google Analytics<ExternalLink size={16} /></a><a href="https://vercel.com/dashboard" target="_blank" rel="noopener noreferrer">Open Vercel<ExternalLink size={16} /></a><a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">Open Supabase<ExternalLink size={16} /></a></div></section><section className="admin-card"><h2>Your content, backed up.</h2><p className="admin-muted">Download the content currently in this editor. Keep a copy before making larger changes.</p><button className="admin-secondary" onClick={exportContent} disabled={!content}><Download size={16} />Export content JSON</button><hr /><h3>Session & access</h3><p className="admin-muted">Sessions last 8 hours. Change PORTFOLIO_ADMIN_PASSWORD in Vercel and redeploy to change your password and invalidate existing sessions. Secrets never appear in this dashboard.</p><button className="admin-secondary" onClick={logout}><LogOut size={16} />Sign out</button></section></div>}
    <footer className="admin-content-footer">Portfolio studio <span>Changes go live when you save.</span></footer></main></div></div>
}
