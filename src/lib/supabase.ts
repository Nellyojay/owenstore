import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

export function getSupabaseClient(): SupabaseClient {
  if (client) return client

  const url: unknown = import.meta.env.VITE_SUPABASE_URL
  const anonKey: unknown = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (typeof url !== 'string' || !url || typeof anonKey !== 'string' || !anonKey) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    )
  }

  client = createClient(url, anonKey)
  return client
}

export const supabase = getSupabaseClient()