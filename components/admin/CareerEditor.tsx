import type { ReactNode } from 'react'
import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react'
import type { Career } from '@/lib/admin-content'

function field(label: string, value: string, update: (v: string) => void, rows = 0) {
  return <label className={rows ? 'admin-full' : ''}><span>{label}</span>
    {rows ? <textarea rows={rows} value={value} onChange={e => update(e.target.value)} />
      : <input value={value} onChange={e => update(e.target.value)} />}
  </label>
}

function collection<T>(title: string, items: T[], blank: T, update: (list: T[]) => void,
  render: (item: T, patch: (changes: Partial<T>) => void) => ReactNode) {
  function move(i: number, j: number) {
    const next = [...items]
    next.splice(j, 0, ...next.splice(i, 1))
    update(next)
  }
  return <div className="career-list admin-full">
    {items.map((item, i) => <div className="career-entry" key={i}>
      <div className="career-tools"><strong>{title} {i + 1}</strong>
        <button aria-label={`Move ${title} ${i+1} up`} disabled={!i} onClick={() => move(i,i-1)}><ArrowUp size={16}/></button>
        <button aria-label={`Move ${title} ${i+1} down`} disabled={i === items.length-1} onClick={() => move(i,i+1)}><ArrowDown size={16}/></button>
        <button aria-label={`Remove ${title} ${i+1}`} disabled={items.length === 1} onClick={() => {
          if (confirm(`Remove ${title} ${i+1}? Save changes to publish the removal.`)) update(items.filter((_,j) => i !== j))
        }}><Trash2 size={16}/></button>
      </div>
      <div className="admin-form-grid">{render(item, changes => update(items.map((v,j) => i === j ? {...v,...changes} : v)))}</div>
    </div>)}
    <button className="admin-secondary" disabled={items.length >= 40} onClick={() => update([...items,blank])}><Plus size={16}/>Add {title.toLowerCase()}</button>
  </div>
}

export function CareerEditor({value: c, onChange}: {value: Career; onChange: (next: Career) => void}) {
  const patch = (changes: Partial<Career>) => onChange({...c,...changes})
  return <div className="career-list">
    <section className="admin-card">
      <h2>Recruiter brief</h2>
      <p className="admin-muted">Use public HTTPS links. Leave the résumé blank to use the original PDF.</p>
      <div className="admin-form-grid">
        {!c.resume.startsWith('/api/resume/') && field('External resume URL',c.resume,resume => patch({resume}))}
        {field('GitHub profile in About',c.github,github => patch({github}))}
        {field('Summary',c.summary,summary => patch({summary}),2)}
        {field('Target roles, one per line',c.roles.join('\n'),v => patch({roles:v.split('\n')}),3)}
        {field('Core skills',c.core,core => patch({core}),2)}
      </div>
    </section>
    <details className="admin-card"><summary>Experience ({c.experience.length})</summary>
      <p className="admin-muted">The first position appears in the recruiter brief.</p>
      {collection('Position', c.experience, {role:'',organisation:'',period:'',location:'',highlights:[]}, experience => patch({experience}), (e,set) => <>
        {field('Role',e.role,role => set({role}))}
        {field('Organisation',e.organisation,organisation => set({organisation}))}
        {field('Period',e.period,period => set({period}))}
        {field('Location',e.location,location => set({location}))}
        {field('Highlights, one per line',e.highlights.join('\n'),v => set({highlights:v.split('\n')}),5)}
      </>)}
    </details>
    <details className="admin-card"><summary>Skills ({c.skills.length} groups)</summary>
      {collection<Career['skills'][number]>('Group',c.skills,{title:'',icon:'code',skills:[{name:'',level:'Strong'}]},skills => patch({skills}),(g,set) => <>
        {field('Group name',g.title,title => set({title}))}
        {collection<typeof g.skills[number]>('Skill',g.skills,{name:'',level:'Strong'},skills => set({skills}),(s,edit) => <>
          {field('Skill name',s.name,name => edit({name}))}
          <label><span>Proficiency</span><select value={s.level} onChange={e => edit({level:e.target.value as typeof s.level})}>
            {['Strong','Working knowledge','Familiar','Currently learning'].map(v => <option key={v}>{v}</option>)}
          </select></label>
        </>)}
      </>)}
    </details>
    <details className="admin-card"><summary>Education ({c.education.length})</summary>
      {collection('Qualification',c.education,{degree:'',institution:'',period:'',location:''},education => patch({education}),(e,set) => <>
        {field('Degree',e.degree,degree => set({degree}))}
        {field('Institution',e.institution,institution => set({institution}))}
        {field('Period',e.period,period => set({period}))}
        {field('Location',e.location,location => set({location}))}
      </>)}
    </details>
    <details className="admin-card"><summary>Certificates ({c.certifications.length})</summary>
      {collection('Certificate',c.certifications,{title:'',provider:'',year:'',description:'',isSimulation:false},certifications => patch({certifications}),(e,set) => <>
        {field('Certificate title',e.title,title => set({title}))}
        {field('Provider',e.provider,provider => set({provider}))}
        {field('Year',e.year,year => set({year}))}
        <label>Credential type<select value={String(e.isSimulation)} onChange={ev => set({isSimulation:ev.target.value === 'true'})}>
          <option value="false">Certification</option><option value="true">Job simulation</option>
        </select></label>
        {field('Description',e.description,description => set({description}),3)}
      </>)}
    </details>
  </div>
}
