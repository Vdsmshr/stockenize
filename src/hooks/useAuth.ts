import { createContext, useContext } from 'react'
import type { AuthState } from '../types/auth'
export const AuthContext = createContext<AuthState & { finishRecovery: () => void }>({ session: null, loading: true, error: null, recovery: false, finishRecovery: () => {} })
export function useAuth() { return useContext(AuthContext) }
