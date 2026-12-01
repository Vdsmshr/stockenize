import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import type { AuthState } from '../types/auth.ts'
export function applyAuthEvent(current: AuthState,event: AuthChangeEvent,session: Session | null): AuthState {
  return { session, loading:false, error:null, recovery:event==='PASSWORD_RECOVERY' || event!=='SIGNED_OUT' && current.recovery }
}
export function routeAccess({loading,signedIn,recovery,loaded,failed,complete,requireProfile=true}: {loading:boolean;signedIn:boolean;recovery:boolean;loaded:boolean;failed:boolean;complete:boolean;requireProfile?:boolean}) {
  if(loading)return 'auth-loading'
  if(!signedIn)return 'login'
  if(recovery)return 'recovery'
  if(!loaded&&!failed)return 'account-loading'
  if(failed)return 'error'
  if(requireProfile&&!complete)return 'onboarding'
  return 'allowed'
}
