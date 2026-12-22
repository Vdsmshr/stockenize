import { client } from '../lib/supabase'
import { check, requireOnline, ServiceError } from './errors'
import type { DemoProfile } from '../types/runtime'
const maxAvatarSize = 2 * 1024 * 1024
const imageTypes = ['image/jpeg', 'image/png', 'image/webp']
const avatarPath = (userId: string) => `${userId}/avatar`
const avatars = () => client().storage.from('profile-avatars')

export type ProfileUpdate = Partial<Pick<DemoProfile, 'alias' | 'risk' | 'investorType'>> & {
  complete?: true
}

async function matchesImageType(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (file.type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (file.type === 'image/png') return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)
  const header = new TextDecoder().decode(bytes)
  return header.startsWith('RIFF') && header.endsWith('WEBP')
}

export const profileService = {
  async get(userId: string) {
    const [profile, investor] = await Promise.all([client().from('profiles').select('*').eq('id',userId).single(), client().from('investor_profiles').select('*').eq('user_id',userId).single()])
    return { profile: check(profile), investor: check(investor) }
  },
  async avatar(userId: string) {
    const store = avatars()
    const { data: files, error } = await store.list(userId, { limit: 1, search: 'avatar' })
    if (error || !files?.some(file => file.name === 'avatar')) return undefined
    const { data } = await store.createSignedUrl(avatarPath(userId), 600, { download: false })
    return data?.signedUrl
  },
  async updateAvatar(userId: string, file: File | null) {
    requireOnline()
    const store = avatars()
    if (!file) {
      const { error } = await store.remove([avatarPath(userId)])
      if (error) throw error
      return
    }
    if (!imageTypes.includes(file.type) || file.size === 0 || file.size > maxAvatarSize) {
      throw new ServiceError('Choose a JPEG, PNG, or WebP image under 2 MB.')
    }
    if (!await matchesImageType(file)) throw new ServiceError('The file format does not match its image type.')
    const image = await createImageBitmap(file).catch(() => null)
    if (!image) throw new ServiceError('This file could not be opened as an image.')
    image.close()
    const { error } = await store.upload(avatarPath(userId), file, { upsert: true, contentType: file.type, cacheControl: '0' })
    if (error) throw error
  },
  async completeTutorial(userId: string) {
    check(await client().from('investor_profiles').update({ tutorial_completed_at: new Date().toISOString() })
      .eq('user_id', userId).select('id').single())
  },
  async update(userId: string, changes: ProfileUpdate, current: DemoProfile) {
    requireOnline()
    const { alias, risk, investorType, complete } = changes
    const hasPreferences = risk !== undefined || investorType !== undefined || complete === true
    if (alias !== undefined && hasPreferences) {
      const { error } = await client().rpc('update_investor_profile', {
        p_name: alias, p_investor_type: investorType ?? current.investorType,
        p_risk_tolerance: risk ?? current.risk, p_onboarding_completed: complete === true,
      })
      if (error?.code === 'PGRST202') {
        throw new ServiceError(complete
          ? 'Saving a name with your profile settings is unavailable. Continue with your current profile and edit your name later.'
          : 'Saving a name and preferences together is unavailable. Save your display name and preferences one at a time.')
      }
      if (error) throw error
    } else if (alias !== undefined) {
      check(await client().from('profiles').update({ full_name: alias }).eq('id', userId).select('id').single())
    } else if (hasPreferences) {
      check(await client().from('investor_profiles').update({
        risk_tolerance: risk, investor_type: investorType, onboarding_completed: complete,
      }).eq('user_id', userId).select('id').single())
    }
  },
}
