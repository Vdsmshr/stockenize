import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database.types'
import { validateSupabaseConfiguration } from '../utils/configuration'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
export const configurationError = validateSupabaseConfiguration(url,key)
export const supabase = configurationError ? null : createClient<Database>(url!, key!, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
})
export function client() { if (!supabase) throw new Error(configurationError ?? 'Supabase is unavailable.'); return supabase }
