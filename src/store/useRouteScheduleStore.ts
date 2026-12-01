import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { EDGES, edgeKey } from '../data/graph'
import { getScheduleStatus } from '../data/schedule'

export interface WalkwayClosureRule {
  id: string
  edgeKey: string
  reason: string
  days: number[]
  enabled: boolean
}

export interface RouteScheduleState {
  closedDays: number[]
  holidays: string[]
  campusClosed: boolean
  accessibleOnly: boolean
  closures: WalkwayClosureRule[]
  setCampusClosed: (value: boolean) => void
  toggleCampusClosed: () => void
  toggleClosedDay: (day: number) => void
  setClosedDays: (days: number[]) => void
  addHoliday: (date: string) => void
  removeHoliday: (date: string) => void
  setAccessibleOnly: (value: boolean) => void
  addClosure: (input: Omit<WalkwayClosureRule, 'id' | 'enabled'>) => void
  removeClosure: (id: string) => void
  toggleClosure: (id: string) => void
  resetSchedule: () => void
}

const DEFAULTS = {
  closedDays: [] as number[],
  holidays: [] as string[],
  campusClosed: false,
  accessibleOnly: false,
  closures: [] as WalkwayClosureRule[],
}

const VALID_EDGE_KEYS = new Set(EDGES.map((edge) => edgeKey(edge.a, edge.b)))

export const useRouteScheduleStore = create<RouteScheduleState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setCampusClosed: (value) => set({ campusClosed: value }),
      toggleCampusClosed: () => set((state) => ({ campusClosed: !state.campusClosed })),
      toggleClosedDay: (day) =>
        set((state) => ({
          closedDays: state.closedDays.includes(day)
            ? state.closedDays.filter((value) => value !== day)
            : [...state.closedDays, day].sort(),
        })),
      setClosedDays: (days) => set({ closedDays: [...days].sort() }),
      addHoliday: (date) =>
        set((state) => (state.holidays.includes(date) ? state : { holidays: [...state.holidays, date].sort() })),
      removeHoliday: (date) =>
        set((state) => ({ holidays: state.holidays.filter((value) => value !== date) })),
      setAccessibleOnly: (value) => set({ accessibleOnly: value }),
      addClosure: (input) =>
        set((state) => ({
          closures: [
            ...state.closures,
            { ...input, id: `closure-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, enabled: true },
          ],
        })),
      removeClosure: (id) =>
        set((state) => ({ closures: state.closures.filter((rule) => rule.id !== id) })),
      toggleClosure: (id) =>
        set((state) => ({
          closures: state.closures.map((rule) =>
            rule.id === id ? { ...rule, enabled: !rule.enabled } : rule,
          ),
        })),
      resetSchedule: () => set({ ...DEFAULTS }),
    }),
    {
      name: 'lakad-route-schedule',
      version: 3,
      migrate: (persistedState, version) => {
        const persisted = persistedState as Partial<RouteScheduleState>
        if (version >= 3) return persisted as RouteScheduleState

        const closedDays = persisted.closedDays ?? []
        let closures = persisted.closures ?? []
        if (version < 2) {
          closures = closures.filter((rule) => rule.id !== 'default-weekend-maintenance')
        }
        closures = closures.filter((rule) => VALID_EDGE_KEYS.has(rule.edgeKey))

        return {
          ...persisted,
          closedDays: closedDays.length === 1 && closedDays[0] === 5 ? [] : closedDays,
          closures,
        } as RouteScheduleState
      },
      partialize: (state) => ({
        closedDays: state.closedDays,
        holidays: state.holidays,
        campusClosed: state.campusClosed,
        accessibleOnly: state.accessibleOnly,
        closures: state.closures,
      }),
    },
  ),
)

export function useRouteScheduleStatus() {
  const schedule = useRouteScheduleStore()
  return useMemo(() => getScheduleStatus(new Date(), schedule), [schedule])
}
