import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ChecklistState {
  checkedIds: string[]
  toggleChecked: (id: string) => void
  isChecked: (id: string) => boolean
  resetChecked: (prefix: string) => void
}

export const useChecklistStore = create<ChecklistState>()(
  persist(
    (set, get) => ({
      checkedIds: [],
      toggleChecked: (id) =>
        set((state) => ({
          checkedIds: state.checkedIds.includes(id)
            ? state.checkedIds.filter((checkedId) => checkedId !== id)
            : [...state.checkedIds, id],
        })),
      isChecked: (id) => get().checkedIds.includes(id),
      resetChecked: (prefix) =>
        set((state) => ({
          checkedIds: state.checkedIds.filter((id) => !id.startsWith(prefix)),
        })),
    }),
    {
      name: 'lakad-guide-checklist',
      partialize: (state) => ({ checkedIds: state.checkedIds }),
    },
  ),
)
