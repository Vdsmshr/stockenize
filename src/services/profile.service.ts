import { client } from '../lib/supabase'
import { check, requireOnline } from './errors'
import type { DemoProfile } from '../types/runtime'
export const profileService = {
  async get(userId: string) {
    const [profile, investor] = await Promise.all([client().from('profiles').select('*').eq('id',userId).single(), client().from('investor_profiles').select('*').eq('user_id',userId).single()])
    return { profile: check(profile), investor: check(investor) }
  },
  async update(userId: string, profile: DemoProfile) {
    requireOnline()
    // Two permitted personal-data writes; onboarding is only marked complete after name save.
    check(await client().from('profiles').update({ full_name: profile.alias }).eq('id', userId).select('id').single())
    check(await client().from('investor_profiles').update({ investor_type: profile.investorType, risk_tolerance: profile.risk, onboarding_completed: profile.complete }).eq('user_id', userId).select('id').single())
  },
}
