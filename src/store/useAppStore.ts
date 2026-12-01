import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AppState {
  savedIds: string[]
  toggleSaved: (id: string) => void
  isSaved: (id: string) => boolean
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      savedIds: ['student-services', 'steer-hub', 'aeb'],
      toggleSaved: (id) =>
        set((state) => ({
          savedIds: state.savedIds.includes(id)
            ? state.savedIds.filter((savedId) => savedId !== id)
            : [...state.savedIds, id],
        })),
      isSaved: (id) => get().savedIds.includes(id),
    }),
    {
      name: 'lakad-saved-places',
      partialize: (state) => ({ savedIds: state.savedIds }),
    },
  ),
)
