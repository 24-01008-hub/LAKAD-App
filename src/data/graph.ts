import { BUILDING_BY_ID } from './campus'
import { ROAD_NODES, ROAD_SEGMENT_GEOMETRIES, walkwayLengthPx } from './campusGeo'

export interface GraphNode {
  id: string
  x: number
  z: number
  building?: string
  label?: string
  selectable?: boolean
}

export interface GraphEdge {
  a: string
  b: string
  label?: string
  minutes?: number
  accessible?: boolean
}

export interface GraphSegment {
  id: string
  a: string
  b: string
  parentKey: string
  walkway: string
  distance: number
  minutes: number
  accessible: boolean
}

export interface PathLeg {
  parentKey: string
  walkway: string
  from: string
  to: string
  distance: number
  minutes: number
  accessible: boolean
}

export const WALK_SPEED_METERS_PER_MINUTE = 80

export const NODES: GraphNode[] = ROAD_NODES.map((node) => ({
  id: node.id,
  x: node.pixel[0] / 10,
  z: node.pixel[1] / 10,
  building: node.building,
  label: node.label,
  selectable: node.selectable,
}))

export const EDGES: GraphEdge[] = [
  { a: 'r-683-0', b: 'r-683-223', label: 'West approach' },
  { a: 'r-683-223', b: 'n-s6', label: 'North student lane' },
  { a: 'n-cics', b: 'n-s5', label: 'CICS ramp' },
  { a: 'n-s5', b: 'n-fdc', label: 'FDC branch' },
  { a: 'n-s5', b: 'n-s1', label: 'Central spine', minutes: 2 },
  { a: 'n-aeb', b: 'r-1058-451', label: 'AEB lane', accessible: false },
  { a: 'n-s2', b: 'n-s4', label: 'Services lane' },
  { a: 'n-s1', b: 'n-s3', label: 'Central spine', minutes: 2 },
  { a: 'r-867-670', b: 'r-1610-670', label: 'Main promenade', minutes: 4 },
  { a: 'r-1279-670', b: 'r-1279-938', label: 'CICS covered walk', minutes: 2 },
  { a: 'n-rgo', b: 'r-1603-922', label: 'RGO ramp', minutes: 2 },
  { a: 'n-s4', b: 'r-873-998', label: 'Rear spine' },
  { a: 'n-gate', b: 'r-865-998', label: 'Entrance lane' },
]

export function edgeKey(a: string, b: string): string {
  return [a, b].sort().join('|')
}

const NODE_MAP = Object.fromEntries(NODES.map((node) => [node.id, node]))
const EDGE_MAP = Object.fromEntries(EDGES.map((edge) => [edgeKey(edge.a, edge.b), edge]))

export function getEdge(a: string, b: string): GraphEdge | undefined {
  return EDGE_MAP[edgeKey(a, b)]
}

export function getGraphNode(id: string): GraphNode | undefined {
  return NODE_MAP[id]
}

export function edgeDistance(edge: GraphEdge): number {
  const key = edgeKey(edge.a, edge.b)
  const lineDistance = walkwayLengthPx(key) / 10
  if (lineDistance > 0) return lineDistance
  const a = NODE_MAP[edge.a]
  const b = NODE_MAP[edge.b]
  if (!a || !b) return 0
  return Math.hypot(b.x - a.x, b.z - a.z)
}

export function edgeMinutes(edge: GraphEdge): number {
  if (edge.minutes !== undefined) return Math.max(1, edge.minutes)
  return Math.max(1, Math.ceil(edgeDistance(edge) / WALK_SPEED_METERS_PER_MINUTE))
}

export function edgeLabel(edge: GraphEdge): string {
  if (edge.label) return edge.label
  const a = NODE_MAP[edge.a]
  const b = NODE_MAP[edge.b]
  return `${a?.label ?? a?.building ?? a?.id ?? edge.a} to ${b?.label ?? b?.building ?? b?.id ?? edge.b}`
}

export function isAccessibleEdge(edge: GraphEdge): boolean {
  return edge.accessible !== false
}

const segmentLengths = new Map<string, number>()
ROAD_SEGMENT_GEOMETRIES.forEach((segment) => {
  segmentLengths.set(
    segment.parentKey,
    (segmentLengths.get(segment.parentKey) ?? 0) + segment.lengthPx,
  )
})

export const SEGMENTS: GraphSegment[] = ROAD_SEGMENT_GEOMETRIES.map((geometry) => {
  const edge = EDGE_MAP[geometry.parentKey]
  const totalPx = segmentLengths.get(geometry.parentKey) || geometry.lengthPx
  const ratio = geometry.lengthPx / totalPx
  return {
    id: geometry.id,
    a: geometry.a,
    b: geometry.b,
    parentKey: geometry.parentKey,
    walkway: edge ? edgeLabel(edge) : 'the walkway',
    distance: geometry.lengthPx / 10,
    minutes: edge
      ? Math.max(0.05, edgeMinutes(edge) * ratio)
      : Math.max(0.05, geometry.lengthPx / 10 / WALK_SPEED_METERS_PER_MINUTE),
    accessible: edge ? isAccessibleEdge(edge) : true,
  }
})

interface AdjacencyEntry {
  to: string
  segment: GraphSegment
}

const ADJ: Record<string, AdjacencyEntry[]> = {}
NODES.forEach((node) => {
  ADJ[node.id] = []
})
SEGMENTS.forEach((segment) => {
  ADJ[segment.a]?.push({ to: segment.b, segment })
  ADJ[segment.b]?.push({ to: segment.a, segment })
})

export function segmentsFrom(id: string): AdjacencyEntry[] {
  return ADJ[id] ?? []
}

export function findPath(startId: string, goalId: string): string[] {
  if (!NODE_MAP[startId] || !NODE_MAP[goalId]) return []
  if (startId === goalId) return [startId]
  const open = new Set([startId])
  const cameFrom: Record<string, string> = {}
  const cost: Record<string, number> = { [startId]: 0 }

  while (open.size) {
    let current = ''
    let minCost = Infinity
    open.forEach((id) => {
      if (cost[id] < minCost) {
        minCost = cost[id]
        current = id
      }
    })
    if (current === goalId) {
      const path = [current]
      while (cameFrom[current]) {
        current = cameFrom[current]
        path.unshift(current)
      }
      return path
    }
    open.delete(current)
    segmentsFrom(current).forEach(({ to, segment }) => {
      const nextCost = cost[current] + segment.minutes
      if (nextCost < (cost[to] ?? Infinity)) {
        cameFrom[to] = current
        cost[to] = nextCost
        open.add(to)
      }
    })
  }
  return []
}

export function pathLegs(path: string[]): PathLeg[] {
  const legs: PathLeg[] = []
  for (let index = 1; index < path.length; index++) {
    const from = path[index - 1]
    const to = path[index]
    const segment = segmentsFrom(from).find((entry) => entry.to === to)?.segment
    if (!segment) continue

    const previous = legs[legs.length - 1]
    if (previous && previous.parentKey === segment.parentKey) {
      previous.to = to
      previous.distance += segment.distance
      previous.minutes += segment.minutes
      previous.accessible = previous.accessible && segment.accessible
      continue
    }

    legs.push({
      parentKey: segment.parentKey,
      walkway: segment.walkway,
      from,
      to,
      distance: segment.distance,
      minutes: segment.minutes,
      accessible: segment.accessible,
    })
  }
  return legs
}

export function pathToPoints(path: string[]) {
  return {
    points: path.map((id) => ({ x: NODE_MAP[id].x, z: NODE_MAP[id].z })),
  }
}

export function buildSteps(path: string[]): Array<{ instruction: string; distance: number; minutes: number }> {
  return pathLegs(path).map((leg) => {
    const fromNode = NODE_MAP[leg.from]
    const toNode = NODE_MAP[leg.to]
    const dx = toNode.x - fromNode.x
    const dz = toNode.z - fromNode.z
    const direction = Math.abs(dx) > Math.abs(dz)
      ? dx > 0 ? 'east' : 'west'
      : dz < 0 ? 'north' : 'south'
    const targetBuilding = BUILDING_BY_ID[toNode.building ?? '']
    let instruction = `Continue ${direction} along ${leg.walkway}.`
    if (targetBuilding) {
      instruction = `Arrive at ${targetBuilding.shortName}.`
    }
    return {
      instruction,
      distance: Math.round(leg.distance * 3.2),
      minutes: leg.minutes,
    }
  })
}
