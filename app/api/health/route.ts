import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

const headers = { 'Cache-Control': 'no-store' }

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const configured = url && key
  if (!configured && !url && !key) {
    return NextResponse.json({ status: 'healthy', mode: 'local' }, { headers })
  }
  if (!configured) {
    return NextResponse.json({ status: 'unhealthy', mode: 'cloud' }, { headers, status: 503 })
  }

  try {
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    const { error } = await supabase.from('profiles')
      .select('id', { head: true }).limit(1).abortSignal(AbortSignal.timeout(2500))
    if (!error) return NextResponse.json({ status: 'healthy', mode: 'cloud' }, { headers })
  } catch {
    // Readiness intentionally emits no backend metadata.
  }
  return NextResponse.json({ status: 'unhealthy', mode: 'cloud' }, { headers, status: 503 })
}
