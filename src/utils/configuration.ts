export function validateSupabaseConfiguration(url?: string, key?: string): string | null {
  if (!url || !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/.test(url)) return 'Supabase URL is missing or invalid. Check your environment configuration.'
  if (!key?.startsWith('sb_publishable_')) return 'A Supabase publishable key is required. Never use a secret or service-role key in the frontend.'
  return null
}
