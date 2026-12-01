import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** Null until the project's URL and publishable key are configured; the app then runs in local demo mode. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const authEnabled = supabase !== null
