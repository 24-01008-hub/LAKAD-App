import type { RouteOptions } from './pathfinding'
import type { RouteScheduleState, WalkwayClosureRule } from '../store/useRouteScheduleStore'

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

type ScheduleSnapshot = Pick<
  RouteScheduleState,
  'closedDays' | 'holidays' | 'campusClosed' | 'accessibleOnly' | 'closures'
>

export interface ScheduleStatus {
  date: Date
  day: number
  dayName: string
  dateKey: string
  campusClosed: boolean
  reasons: string[]
  closedEdges: Set<string>
  closedEdgeRules: WalkwayClosureRule[]
  accessibleOnly: boolean
  options: RouteOptions
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function scheduledDayReason(day: number): string {
  return `${DAY_NAMES[day]} campus closure (admin enabled)`
}

export function getScheduleStatus(date: Date, state: ScheduleSnapshot): ScheduleStatus {
  const day = date.getDay()
  const dateKey = localDateKey(date)
  const reasons: string[] = []

  if (state.campusClosed) reasons.push('Manual campus closure / no office hours')
  if (state.closedDays.includes(day)) reasons.push(scheduledDayReason(day))
  if (state.holidays.includes(dateKey)) reasons.push(`Holiday: ${dateKey}`)

  const closedEdgeRules = state.closures.filter(
    (rule) => rule.enabled && rule.days.includes(day),
  )
  closedEdgeRules.forEach((rule) => {
    reasons.push(`Closed walkway: ${rule.reason}`)
  })

  const campusClosed = reasons.some((reason) => !reason.startsWith('Closed walkway:'))

  return {
    date,
    day,
    dayName: DAY_NAMES[day],
    dateKey,
    campusClosed,
    reasons,
    closedEdges: new Set(closedEdgeRules.map((rule) => rule.edgeKey)),
    closedEdgeRules,
    accessibleOnly: state.accessibleOnly,
    options: {
      campusClosed,
      closedEdges: new Set(closedEdgeRules.map((rule) => rule.edgeKey)),
      accessibleOnly: state.accessibleOnly,
    },
  }
}
