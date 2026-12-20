import { client } from '../lib/supabase'
import { check, requireOnline, ServiceError } from './errors'
import type { DemoProfile } from '../types/runtime'
const maxAvatarSize = 2 * 1024 * 1024
const imageTypes = ['image/jpeg', 'image/png', 'image/webp']
const avatarPath = (userId: string) => `${userId}/avatar`
const avatars = () => client().storage.from('profile-avatars')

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
  async update(profile: DemoProfile) {
    requireOnline()
    const { error } = await client().rpc('update_investor_profile', {
      p_name: profile.alias, p_investor_type: profile.investorType,
      p_risk_tolerance: profile.risk, p_onboarding_completed: profile.complete,
    })
    if (error) throw error
  },
}
