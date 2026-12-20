'use client'
import { useEffect, useState } from 'react'

type Status = {enabled:boolean;backup?:string;events:{created_at:string;event:string}[]}
export function Security() {
  const [status,setStatus] = useState<Status>()
  const [key,setKey] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{
    fetch('/api/admin/security',{cache:'no-store'}).then(r=>{
      if (!r.ok) throw Error()
      return r.json()
    }).then(setStatus).catch(()=>setError('Security history unavailable. Refresh to retry.'))
  },[])
  return <details className="admin-card">
    <summary>Security {status && (status.enabled ? '· Authenticator enabled' : '· Set up two-factor authentication')}</summary>
    {status && <>
      <p>Latest content snapshot · {status.backup ? new Date(status.backup).toLocaleString() : 'Unavailable'}</p>
      {!status.enabled && <form className="grid gap-3 my-4" onSubmit={async e=>{
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        setBusy(true)
        setError('')
        try {
          const r = await fetch('/api/admin/security',{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({password:form.get('password'),code:form.get('code') || undefined})})
          if (r.status===429) {setError('Wait 15 minutes before trying again.');return}
          if (r.status===401) {setError('Your session expired. Sign in again.');return}
          if (r.status===403) {setError('Check your password and code. If setup expired, start again with a new key.');return}
          if (r.status===409) {setError('Your security settings changed. Refresh to check your status.');return}
          if (!r.ok) {setError('The server could not complete setup. Refresh to check your status before retrying.');return}
          const data = await r.json()
          if (data.ok) {window.location.reload();return}
          setKey(data.key)
        } catch {setError('No confirmation received. Refresh to check your status before retrying.')}
        finally {setBusy(false)}
      }}>
        <label>Confirm admin password<input required type="password" autoComplete="current-password" name="password" /></label>
        {key && <>
          <p>Enter this private setup key in your authenticator app as a time-based account within 10 minutes. Store a copy securely for recovery. Enabling signs out all sessions. Use the next code to sign in.</p>
          <code style={{overflowWrap:'anywhere'}}>{key}</code>
          <label>Six-digit code<input required name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" /></label>
        </>}
        <button className="admin-primary" type="submit" disabled={busy}>{key?'Verify and enable':'Set up authenticator'}</button>
      </form>}
      <h3>Recent security activity</h3>
      {status.events.length===0 && <p>No events recorded yet.</p>}
      {status.events.map((row,i)=><p key={i}>{new Date(row.created_at).toLocaleString()} · {row.event}</p>)}
    </>}
    {error && <p role="alert">{error}</p>}
  </details>
}
