import { guard, apiError } from '@/lib/admin-request'
import { database } from '@/lib/admin-store'

const limit = 3 * 1024 * 1024

export async function POST(request: Request) {
  const denied = await guard(request)
  if (denied) return denied
  try {
    if (request.headers.get('content-type') !== 'application/pdf') throw new Error('Choose a PDF file.')
    const reader = request.body?.getReader()
    if (!reader) throw new Error('Empty upload.')
    const parts: Uint8Array[] = []
    let size = 0
    while (true) {
      const {done,value} = await reader.read()
      if (done) break
      size += value.length
      if (size > limit) {
        await reader.cancel()
        return Response.json({error:'Choose a PDF under 3 MiB.'},{status:413})
      }
      parts.push(value)
    }
    const bytes = Buffer.concat(parts)
    if (!/^%PDF-\d\.\d/.test(bytes.subarray(0,8).toString('ascii')) ||
        !bytes.subarray(-1024).includes('%%EOF') || !bytes.includes('startxref')) {
      throw new Error('This file does not look like a complete PDF.')
    }
    const id = crypto.randomUUID()
    await database('portfolio_pdfs',{method:'POST',body:JSON.stringify({id,payload:bytes.toString('base64')})})
    return Response.json({url:'/api/resume/'+id})
  } catch (e) { return apiError(e) }
}
