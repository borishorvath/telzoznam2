import { NextResponse } from 'next/server'
import { getServerSupabase } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = getServerSupabase()
    // Head-only query to validate connectivity. If the table doesn't exist yet,
    // we'll still report connectivity OK but schema not ready.
    const { error, count } = await supabase
      .from('companies')
      .select('*', { head: true, count: 'exact' })

    if (error) {
      // PostgREST uses Postgres error codes; 42P01 = undefined_table
      if ((error as any).code === '42P01') {
        return NextResponse.json({ ok: true, schemaReady: false, note: 'companies table not found' })
      }
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, schemaReady: true, count: count ?? null })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? 'Unknown error' }, { status: 500 })
  }
}