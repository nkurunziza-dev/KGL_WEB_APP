import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '@/types'

interface AuthState {
  user: AuthUser | null
  setToken: (token: string) => AuthUser
  invalidate: () => void
  logout: () => void
}

function decodeToken(token: string): Omit<AuthUser, 'token'> {
  const payload = token.split('.')[1]
  if (!payload) throw new Error('Invalid token')

  const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
  const decoded = JSON.parse(atob(padded)) as Record<string, unknown>

  return {
    name: String(decoded.name ?? ''),
    userName: String(decoded.userName ?? ''),
    role: String(decoded.role ?? ''),
    branch: String(decoded.branch ?? ''),
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setToken: (token) => {
        const decoded = decodeToken(token)
        const user: AuthUser = { ...decoded, token }
        set({ user })
        return user
      },
      invalidate: () => set({ user: null }),
      logout: () => {
        localStorage.clear()
        sessionStorage.clear()
        set({ user: null })
        window.location.assign('/login')
      },
    }),
    {
      name: 'kgl-auth',
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
