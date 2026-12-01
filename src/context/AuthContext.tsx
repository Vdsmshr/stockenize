import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from '../hooks/useAuth'
import type { AuthState } from '../types/auth'
import { applyAuthEvent } from '../utils/authState'
import { clearRequestKeys } from '../utils/requestKey'
import { configurationError, supabase } from '../lib/supabase'
import { friendlyError } from '../services/errors'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: !configurationError, error: configurationError, recovery: false })
  useEffect(() => {
    if (!supabase) return
    let active = true
    let events = 0
    // The callback stays synchronous: no nested Auth request/deadlock in SDK locks.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      events++
      if(event==='SIGNED_OUT') clearRequestKeys()
      if (active) setState(s => applyAuthEvent(s,event,session))
    })
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && events===0) setState(s => ({ ...s, session: data.session, loading: false, error: error ? friendlyError(error) : null }))
    }).catch(error => { if (active) setState(s => ({ ...s, loading: false, error: friendlyError(error) })) })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}
