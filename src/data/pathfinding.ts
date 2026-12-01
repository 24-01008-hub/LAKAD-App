import { BUILDING_BY_ID } from './campus'
import { edgeLabel, getEdge, NODES, pathLegs, segmentsFrom, type GraphSegment } from './graph'

const METERS_PER_UNIT = 3.2

export type RoutePreference = 'time' | 'distance' | 'hops'

export const ROUTE_PREFERENCES: RoutePreference[] = ['time', 'distance', 'hops']

export const ROUTE_PREFERENCE_LABELS: Record<RoutePreference, string> = {
  time: 'Least time',
  distance: 'Shortest walk',
  hops: 'Fewest segments',
}

export interface RouteStep {
  instruction: string
  distance: number
  minutes: number
  walkway: string
  accessible: boolean
}

export interface RouteLeg {
  from: string
  to: string
  result: RouteResult
}

export interface RouteResult {
  found: boolean
  source: string
  goal: string
  path: string[]
  hops: number
  visited: string[]
  cost: number
  minutes: number
  distanceMeters: number
  steps: RouteStep[]
  elapsedMs: number
  accessible: boolean
  reason?: string
  explored?: string[]
  preference?: RoutePreference
  via?: string[]
  legs?: RouteLeg[]
}

export interface RouteOptions {
  closedEdges?: Set<string>
  avoidEdges?: Set<string>
  campusClosed?: boolean
  accessibleOnly?: boolean
  preference?: RoutePreference
}

export interface RouteAlternative {
  id: string
  label: string
  preference: RoutePreference
  result: RouteResult
  avoidEdge?: string
}

const NODE_IDS = new Set(NODES.map((node) => node.id))
const NODE_MAP = Object.fromEntries(NODES.map((node) => [node.id, node]))

function resolveNodeId(input: string): string | null {
  if (NODE_IDS.has(input)) return input
  const match = NODES.find((node) => node.building === input)
  return match?.id ?? null
}

function noRoute(start: string, goal: string, reason: string, options: RouteOptions = {}): RouteResult {
  return {
    found: false,
    source: start,
    goal,
    path: [],
    hops: 0,
    visited: [],
    cost: 0,
    minutes: 0,
    distanceMeters: 0,
    steps: [],
    elapsedMs: 0,
    accessible: true,
    reason,
    explored: [],
    preference: options.preference ?? 'time',
    via: [],
  }
}

function wholeMinutes(value: number): number {
  return value > 0 ? Math.max(1, Math.round(value)) : 0
}

function routeScore(segment: GraphSegment, preference: RoutePreference): number {
  if (preference === 'distance') return segment.distance
  if (preference === 'hops') return 1
  return segment.minutes
}

function lowestScore(open: Set<string>, score: Record<string, number>): string {
  let best = ''
  let bestScore = Infinity
  open.forEach((id) => {
    const value = score[id] ?? Infinity
    if (value < bestScore) {
      bestScore = value
      best = id
    }
  })
  return best
}

function makeSteps(path: string[]): RouteStep[] {
  return pathLegs(path).map((leg) => {
    const from = NODE_MAP[leg.from]
    const to = NODE_MAP[leg.to]
    const dx = to.x - from.x
    const dz = to.z - from.z
    const direction = Math.abs(dx) > Math.abs(dz)
      ? dx > 0 ? 'east' : 'west'
      : dz < 0 ? 'north' : 'south'
    const distanceMeters = Math.round(leg.distance * METERS_PER_UNIT)

    return {
      instruction: `Follow ${leg.walkway} ${direction} for about ${distanceMeters} m.`,
      distance: distanceMeters,
      minutes: wholeMinutes(leg.minutes),
      walkway: leg.walkway,
      accessible: leg.accessible,
    }
  })
}

export function findShortestPath(inputStart: string, inputGoal: string, options: RouteOptions = {}): RouteResult {
  const started = performance.now()
  const start = resolveNodeId(inputStart)
  const goal = resolveNodeId(inputGoal)
  const preference = options.preference ?? 'time'

  if (!start || !goal) {
    return noRoute(inputStart, inputGoal, 'Start or destination is not on the route network.', options)
  }
  if (options.campusClosed) {
    return noRoute(inputStart, inputGoal, 'Campus is closed for this date, so navigation is unavailable.', options)
  }
  if (start === goal) {
    return {
      found: true,
      source: start,
      goal,
      path: [start],
      hops: 0,
      visited: [start],
      cost: 0,
      minutes: 0,
      distanceMeters: 0,
      steps: [],
      elapsedMs: Math.round(performance.now() - started),
      accessible: true,
      explored: [start],
      preference,
      via: [],
    }
  }

  const open = new Set([start])
  const cameFrom: Record<string, string> = {}
  const score: Record<string, number> = { [start]: 0 }
  const minutes: Record<string, number> = { [start]: 0 }
  const distance: Record<string, number> = { [start]: 0 }
  const accessible: Record<string, boolean> = { [start]: true }
  const explored: string[] = []

  while (open.size) {
    const current = lowestScore(open, score)
    if (!current) break
    if (current === goal) break
    open.delete(current)
    explored.push(current)

    for (const { to, segment } of segmentsFrom(current)) {
      if (options.closedEdges?.has(segment.parentKey)) continue
      if (options.avoidEdges?.has(segment.parentKey)) continue
      if (options.accessibleOnly && !segment.accessible) continue

      const nextScore = score[current] + routeScore(segment, preference)
      const nextMinutes = minutes[current] + segment.minutes
      const nextDistance = distance[current] + segment.distance
      const bestScore = score[to] ?? Infinity
      const bestMinutes = minutes[to] ?? Infinity
      const bestDistance = distance[to] ?? Infinity
      const isBetter =
        nextScore < bestScore - 0.000001 ||
        (Math.abs(nextScore - bestScore) <= 0.000001 &&
          (nextMinutes < bestMinutes - 0.000001 ||
            (Math.abs(nextMinutes - bestMinutes) <= 0.000001 && nextDistance < bestDistance - 0.000001)))

      if (!isBetter) continue
      cameFrom[to] = current
      score[to] = nextScore
      minutes[to] = nextMinutes
      distance[to] = nextDistance
      accessible[to] = accessible[current] && segment.accessible
      open.add(to)
    }
  }

  if (minutes[goal] === undefined) {
    const reason = options.accessibleOnly
      ? 'No step-free route is available with the current walkway closures.'
      : options.closedEdges?.size
        ? 'No route is available because the required walkways are closed.'
        : 'No route was found on the campus network.'
    return noRoute(inputStart, inputGoal, reason, options)
  }

  const path = [goal]
  let cursor = goal
  while (cameFrom[cursor]) {
    cursor = cameFrom[cursor]
    path.unshift(cursor)
  }

  return {
    found: true,
    source: start,
    goal,
    path,
    hops: Math.max(0, path.length - 1),
    visited: path,
    cost: Number(distance[goal].toFixed(2)),
    minutes: wholeMinutes(minutes[goal]),
    distanceMeters: Math.round(distance[goal] * METERS_PER_UNIT),
    steps: makeSteps(path),
    elapsedMs: Math.round(performance.now() - started),
    accessible: accessible[goal],
    explored,
    preference,
    via: [],
  }
}

function resolveWaypoints(inputVia: string[], start: string, goal: string): string[] {
  const resolved = inputVia
    .map((id) => resolveNodeId(id))
    .filter((id): id is string => Boolean(id))
  return resolved.filter((id, index) => id !== start && id !== goal && resolved.indexOf(id) === index)
}

function mergeLegs(legs: RouteResult[], via: string[]): RouteResult {
  const first = legs[0]
  const last = legs[legs.length - 1]
  const path: string[] = []

  legs.forEach((leg) => {
    leg.path.forEach((node, index) => {
      if (index === 0 && path.length > 0) return
      path.push(node)
    })
  })

  const steps = legs.flatMap((leg, index) => {
    if (index === 0) return leg.steps
    return [
      {
        instruction: `Reach ${nodeLabel(leg.source)} and continue from the waypoint.`,
        distance: 0,
        minutes: 0,
        walkway: 'Waypoint',
        accessible: true,
      },
      ...leg.steps,
    ]
  })

  return {
    found: legs.length > 0 && legs.every((leg) => leg.found),
    source: first?.source ?? '',
    goal: last?.goal ?? '',
    path,
    hops: Math.max(0, path.length - 1),
    visited: Array.from(new Set(legs.flatMap((leg) => leg.visited))),
    cost: Number(legs.reduce((total, leg) => total + leg.cost, 0).toFixed(2)),
    minutes: legs.reduce((total, leg) => total + leg.minutes, 0),
    distanceMeters: legs.reduce((total, leg) => total + leg.distanceMeters, 0),
    steps,
    elapsedMs: legs.reduce((total, leg) => total + leg.elapsedMs, 0),
    accessible: legs.every((leg) => leg.accessible),
    reason: legs.find((leg) => !leg.found)?.reason,
    explored: Array.from(new Set(legs.flatMap((leg) => leg.explored ?? []))),
    preference: last?.preference ?? 'time',
    via,
    legs: legs.map((leg) => ({ from: leg.source, to: leg.goal, result: leg })),
  }
}

export function findRouteWithWaypoints(
  inputStart: string,
  inputGoal: string,
  inputVia: string[] = [],
  options: RouteOptions = {},
): RouteResult {
  const start = resolveNodeId(inputStart)
  const goal = resolveNodeId(inputGoal)

  if (!start || !goal) return findShortestPath(inputStart, inputGoal, options)

  const via = resolveWaypoints(inputVia, start, goal)
  const stops = [start, ...via, goal]
  const legs = stops.slice(0, -1).map((from, index) =>
    findShortestPath(from, stops[index + 1], options),
  )

  if (legs.length === 1) return { ...legs[0], via: [] }
  return mergeLegs(legs, via)
}

function pathSegmentKeys(path: string[], options: RouteOptions): string[] {
  const keys = new Set<string>()
  path.slice(0, -1).forEach((from, index) => {
    const to = path[index + 1]
    segmentsFrom(from).forEach(({ to: next, segment }) => {
      if (next !== to) return
      if (options.closedEdges?.has(segment.parentKey)) return
      if (options.avoidEdges?.has(segment.parentKey)) return
      keys.add(segment.parentKey)
    })
  })
  return [...keys]
}

function walkwayLabel(key: string): string {
  const [a, b] = key.split('|')
  const edge = getEdge(a, b)
  return edge ? edgeLabel(edge) : key
}

export function findRouteAlternatives(
  inputStart: string,
  inputGoal: string,
  options: RouteOptions = {},
  inputVia: string[] = [],
): RouteAlternative[] {
  const seen = new Set<string>()
  const alternatives: RouteAlternative[] = []

  const add = (alternative: RouteAlternative) => {
    if (!alternative.result.found) return
    const key = alternative.result.path.join('|')
    if (seen.has(key)) return
    seen.add(key)
    alternatives.push(alternative)
  }

  ROUTE_PREFERENCES.forEach((preference) => {
    add({
      id: preference,
      label: ROUTE_PREFERENCE_LABELS[preference],
      preference,
      result: findRouteWithWaypoints(inputStart, inputGoal, inputVia, { ...options, preference }),
    })
  })

  const baseline = alternatives[0]
  if (baseline) {
    for (const key of pathSegmentKeys(baseline.result.path, options)) {
      if (alternatives.length >= 5) break
      const avoidEdges = new Set([...(options.avoidEdges ?? []), key])
      add({
        id: `detour:${key}`,
        label: `Avoid ${walkwayLabel(key)}`,
        preference: baseline.preference,
        avoidEdge: key,
        result: findRouteWithWaypoints(inputStart, inputGoal, inputVia, {
          ...options,
          avoidEdges,
          preference: baseline.preference,
        }),
      })
    }
  }

  return alternatives
}

export function nodeLabel(id: string): string {
  const node = NODE_MAP[id]
  if (!node) return id
  if (node.label) return node.label
  if (node.building) return BUILDING_BY_ID[node.building]?.shortName ?? node.building
  return id
    .replace(/^n-/, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function lowestCostEdge(edges: Array<{ a: string; b: string; cost: number }>) {
  return edges.reduce((lowest, edge) => (edge.cost < lowest.cost ? edge : lowest), edges[0])
}
