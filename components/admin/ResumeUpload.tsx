'use client'
import { useState } from 'react'

export function ResumeUpload({value,onChange}:{value:string;onChange:(path:string)=>void}) {
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function upload(file: File) {
    setError('')
    if (file.size > 3*1024*1024 || !file.size) return setError('Choose a nonempty PDF up to 3 MiB.')
    setBusy(true)
    try {
      const response = await fetch('/api/admin/resume',{method:'POST',headers:{'Content-Type':'application/pdf'},body:file})
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Upload failed.')
      onChange(result.url)
    } catch(e) { setError(e instanceof Error ? e.message : 'Upload failed.') }
    finally { setBusy(false) }
  }
  return <section className="admin-card">
    <h2>Résumé PDF</h2>
    <p className="admin-muted">Choose a public copy up to 3 MiB. Review the PDF before clicking Save changes. Unpublished files remain in private storage.</p>
    <input type="file" aria-label="Upload résumé PDF" accept=".pdf,application/pdf" disabled={busy} onChange={e=>{
      const file=e.target.files?.[0]
      e.target.value=''
      if(file) void upload(file)
    }} />
    {busy && <p role="status">Uploading PDF…</p>}
    {error && <p role="alert" className="admin-error">{error}</p>}
    {value.startsWith('/api/resume/') && <div className="studio-toolbar">
      <a href={value} download className="admin-secondary">Download for review</a>
      <button className="admin-secondary" disabled={busy} onClick={()=>onChange('')}>Use original PDF</button>
    </div>}
  </section>
}
