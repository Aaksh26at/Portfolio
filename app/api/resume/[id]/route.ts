import { database, readContent } from '@/lib/admin-store'
import { isAdmin } from '@/lib/admin-auth'

export async function GET(_request: Request, {params}: {params:Promise<{id:string}>}) {
  const {id} = await params
  const missing = () => new Response(null,{status:404,headers:{'Cache-Control':'no-store'}})
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) return missing()
  try {
    const saved = await readContent()
    if (saved.content.career.resume !== '/api/resume/'+id && !await isAdmin()) return missing()
    const rows = await (await database('portfolio_pdfs?id=eq.'+id+'&select=payload')).json()
    if (!rows[0]) return missing()
    return new Response(new Uint8Array(Buffer.from(rows[0].payload,'base64')), {headers:{
      'Content-Type':'application/pdf',
      'Content-Disposition':'attachment; filename="aakshat-agarwal.pdf"',
      'Content-Security-Policy':"default-src 'none'; sandbox",
      'Cache-Control':'private, no-store',
      'X-Content-Type-Options':'nosniff',
      'X-Robots-Tag':'noindex',
    }})
  } catch { return new Response(null,{status:503}) }
}
