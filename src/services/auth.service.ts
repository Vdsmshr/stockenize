import { client } from '../lib/supabase'
import { createAuthService } from './auth.api'
export const authService = createAuthService(() => client().auth, () => window.location.origin)
