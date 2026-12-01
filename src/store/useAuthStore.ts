import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

export interface AuthUser {
  name: string
  email: string
  initials: string
}

interface AuthState {
  user: AuthUser | null
  remember: boolean
  signIn: (email: string, remember: boolean, name?: string) => void
  signOut: () => void
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'student'
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim()
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'LA'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

const hybridStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name) ?? sessionStorage.getItem(name),
  setItem: (name, value) => {
    let remember = true
    try {
      remember = JSON.parse(value)?.state?.remember !== false
    } catch {
      remember = true
    }
    const target = remember ? localStorage : sessionStorage
    const other = remember ? sessionStorage : localStorage
    other.removeItem(name)
    target.setItem(name, value)
  },
  removeItem: (name) => {
    localStorage.removeItem(name)
    sessionStorage.removeItem(name)
  },
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      remember: true,
      signIn: (email, remember, name) => {
        const displayName = name?.trim() || nameFromEmail(email)
        set({
          remember,
          user: {
            name: displayName,
            email,
            initials: initialsFor(displayName),
          },
        })
      },
      signOut: () => set({ user: null }),
    }),
    {
      name: 'lakad-session',
      storage: createJSONStorage(() => hybridStorage),
      partialize: (state) => ({ user: state.user, remember: state.remember }),
    },
  ),
)
