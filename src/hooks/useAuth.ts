import { createContext, useContext } from 'react'
import type { AuthState } from '../types/auth'
export const AuthContext = createContext<AuthState>({ session: null, loading: true, error: null, recovery: false })
export function useAuth() { return useContext(AuthContext) }
