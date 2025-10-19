import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Singleton instance
let supabaseInstance: SupabaseClient | null = null

// Browser Supabase client (uses anon key). Do NOT include service role here.
// Usage: import { getBrowserSupabase } from '@/lib/supabase/client'
// const supabase = getBrowserSupabase()
export function getBrowserSupabase(): SupabaseClient {
  // Return existing instance if it exists
  if (supabaseInstance) {
    return supabaseInstance
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anon) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  // Create and store the singleton instance
  supabaseInstance = createClient(url, anon, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  })

  return supabaseInstance
}
