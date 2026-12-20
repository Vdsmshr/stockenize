import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database.types.ts'
import { check, requireOnline } from './errors.ts'
import { clearRequestKeys } from '../utils/requestKey.ts'
type AuthClient = Pick<SupabaseClient<Database>['auth'], 'signInWithPassword' | 'signUp' | 'resend' | 'resetPasswordForEmail' | 'updateUser' | 'signOut' | 'signInWithOAuth'>
export function createAuthService(auth: () => AuthClient, origin: () => string) {
  const redirect = (path: string) => new URL(path,origin()).href
  return {
    async login(email: string,password: string) { requireOnline(); return check(await auth().signInWithPassword({email,password})) },
    async register(email: string,password: string) { requireOnline(); return check(await auth().signUp({email,password,options:{emailRedirectTo:redirect('/auth/callback')}})) },
    async resendConfirmation(email: string) {
      requireOnline()
      check(await auth().resend({ type: 'signup', email, options: { emailRedirectTo: redirect('/auth/callback') } }))
    },
    async resetPassword(email: string) { requireOnline(); check(await auth().resetPasswordForEmail(email,{redirectTo:redirect('/update-password?recovery=1')})) },
    async updatePassword(password: string) { requireOnline(); check(await auth().updateUser({password})) },
    async logout() {
      // The installed SDK removes the local session before attempting server
      // token revocation, so device sign-out must not be blocked by navigator.onLine.
      try { const {error}=await auth().signOut({scope:'local'}); if(error)throw error }
      finally { clearRequestKeys() }
    },
    async google() { requireOnline(); return check(await auth().signInWithOAuth({provider:'google',options:{redirectTo:redirect('/auth/callback')}})) },
  }
}
