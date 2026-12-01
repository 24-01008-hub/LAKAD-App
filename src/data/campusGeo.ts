export const CAMPUS_ORIGIN = { lat: 13.7840845, lng: 121.0743859 } as const

export const METERS_PER_UNIT = 3.2
export const MAP_IMAGE = '/campus-map.png'
export const MAP_WIDTH = 1920
export const MAP_HEIGHT = 1080

export type PixelPoint = [number, number]
export type LatLngTuple = [number, number]

export function toLeafletPoint([x, y]: PixelPoint): LatLngTuple {
  return [-y, x]
}

export const IMAGE_BOUNDS: [LatLngTuple, LatLngTuple] = [
  [0, 0],
  [-MAP_HEIGHT, MAP_WIDTH],
]

export const CAMPUS_CENTER: LatLngTuple = [-MAP_HEIGHT / 2, MAP_WIDTH / 2]
export const CAMPUS_BOUNDS: [LatLngTuple, LatLngTuple] = IMAGE_BOUNDS

export const BUILDING_LABELS: Record<string, string> = {
  entrance: 'ENTRANCE',
  cet: 'CET BUILDING',
  'student-services': 'STUDENT SERVICES CENTER',
  'waiting-lounge': 'WAITING LOUNGE',
  'steer-hub': 'STEER HUB',
  'student-lounge': 'STUDENT LOUNGE',
  fdc: 'FITNESS DEVELOPMENT CENTER',
  aeb: 'AEB BUILDING',
  rgo: 'PFMO, RGO, ROTC Office',
  cics: 'CICS BUILDING',
  'second-lounge': 'STUDENT LOUNGE',
  rgr: 'RGR BUILDING',
}

export function buildingLabel(id: string): string {
  return BUILDING_LABELS[id] ?? id.replace(/-/g, ' ').toUpperCase()
}

export const BUILDING_PIXELS: Record<string, PixelPoint> = {
  entrance: [1312, 1058],
  cet: [1438, 752],
  'student-services': [1050, 904],
  'waiting-lounge': [1174, 695],
  'steer-hub': [1526, 562],
  'student-lounge': [1100, 631],
  fdc: [1354, 355],
  aeb: [714, 534],
  rgo: [1658, 416],
  cics: [1279, 114],
  'second-lounge': [1043, 231],
  rgr: [925, 166],
}

export interface PixelBox {
  left: number
  top: number
  right: number
  bottom: number
}

export const BUILDING_FOCUS_BOXES: Record<string, PixelBox> = {
  entrance: { left: 1220, top: 980, right: 1400, bottom: MAP_HEIGHT },
  cet: { left: 1330, top: 690, right: 1540, bottom: 820 },
  'student-services': { left: 950, top: 845, right: 1150, bottom: 970 },
  'waiting-lounge': { left: 1060, top: 640, right: 1280, bottom: 750 },
  'steer-hub': { left: 1430, top: 510, right: 1620, bottom: 620 },
  'student-lounge': { left: 1000, top: 580, right: 1200, bottom: 690 },
  fdc: { left: 1250, top: 295, right: 1450, bottom: 415 },
  aeb: { left: 620, top: 475, right: 810, bottom: 590 },
  rgo: { left: 1560, top: 350, right: 1760, bottom: 480 },
  cics: { left: 1180, top: 40, right: 1380, bottom: 190 },
  'second-lounge': { left: 950, top: 175, right: 1140, bottom: 285 },
  rgr: { left: 830, top: 95, right: 1020, bottom: 220 },
}

export function pixelBoxToLatLngBounds(box: PixelBox): [LatLngTuple, LatLngTuple] {
  return [
    [-box.bottom, box.left],
    [-box.top, box.right],
  ]
}

export function buildingFocusBounds(id: string): [LatLngTuple, LatLngTuple] | null {
  const box = BUILDING_FOCUS_BOXES[id]
  return box ? pixelBoxToLatLngBounds(box) : null
}

export const NODE_PIXELS: Record<string, PixelPoint> = {
  'n-gate': [1219, 998],
  'n-s1': [961, 451],
  'n-s2': [873, 451],
  'n-s3': [961, 670],
  'n-s4': [873, 670],
  'n-s5': [961, 347],
  'n-s6': [961, 223],
  'n-services': [1050, 998],
  'n-waiting': [1174, 670],
  'n-steer': [1526, 670],
  'n-student-lounge': [1100, 670],
  'n-cet': [1438, 670],
  'n-fdc': [1188, 347],
  'n-aeb': [818, 451],
  'n-rgo': [1603, 670],
  'n-cics': [961, 191],
  'n-second-lounge': [1043, 223],
  'n-rgr': [925, 223],
}

export const NODE_BUILDINGS: Record<string, string> = {
  'n-gate': 'entrance',
  'n-services': 'student-services',
  'n-waiting': 'waiting-lounge',
  'n-steer': 'steer-hub',
  'n-student-lounge': 'student-lounge',
  'n-cet': 'cet',
  'n-fdc': 'fdc',
  'n-aeb': 'aeb',
  'n-rgo': 'rgo',
  'n-cics': 'cics',
  'n-second-lounge': 'second-lounge',
  'n-rgr': 'rgr',
}

export const NODE_LABELS: Record<string, string> = {
  'n-s1': 'Main walkway junction 1',
  'n-s2': 'Main walkway junction 2',
  'n-s3': 'Main walkway junction 3',
  'n-s4': 'Main walkway junction 4',
  'n-s5': 'Main walkway junction 5',
  'n-s6': 'Main walkway junction 6',
}

const NAMED_PIXEL_IDS = new Map(
  Object.entries(NODE_PIXELS).map(([id, [x, y]]) => [`${x},${y}`, id]),
)

function nodeIdForPixel(pixel: PixelPoint): string {
  const rounded: PixelPoint = [Math.round(pixel[0]), Math.round(pixel[1])]
  return NAMED_PIXEL_IDS.get(`${rounded[0]},${rounded[1]}`) ?? `r-${rounded[0]}-${rounded[1]}`
}

function walkwayKey(a: string, b: string): string {
  return [a, b].sort().join('|')
}

function roadWalkway(
  from: PixelPoint,
  to: PixelPoint,
  via: PixelPoint[] = [],
): [string, PixelPoint[]] {
  return [
    walkwayKey(nodeIdForPixel(from), nodeIdForPixel(to)),
    [from, ...via, to],
  ]
}

export const WALKWAY_LINES: Record<string, PixelPoint[]> = Object.fromEntries([
  roadWalkway([683, 0], [683, 223]),
  roadWalkway([683, 223], [961, 223], [[925, 223], [1043, 223]]),
  roadWalkway([961, 191], [961, 347]),
  roadWalkway([961, 347], [1188, 347]),
  roadWalkway([961, 347], [961, 451]),
  roadWalkway([818, 451], [1058, 451], [[873, 451], [961, 451]]),
  roadWalkway([873, 451], [873, 670]),
  roadWalkway([961, 451], [961, 670]),
  roadWalkway([867, 670], [1610, 670], [
    [873, 670], [961, 670], [1100, 670], [1174, 670], [1279, 670], [1438, 670], [1526, 670], [1603, 670],
  ]),
  roadWalkway([1279, 670], [1279, 938]),
  roadWalkway([1603, 670], [1603, 922]),
  roadWalkway([873, 670], [873, 998]),
  roadWalkway([865, 998], [1219, 998], [[873, 998], [1050, 998]]),
])

export interface RoadNode {
  id: string
  pixel: PixelPoint
  building?: string
  label?: string
  selectable: boolean
}

export interface RoadSegmentGeometry {
  id: string
  a: string
  b: string
  parentKey: string
  pixels: [PixelPoint, PixelPoint]
  lengthPx: number
}

interface AtomicLine {
  parentKey: string
  from: PixelPoint
  to: PixelPoint
  splits: number[]
}

function pointAlong(from: PixelPoint, to: PixelPoint, t: number): PixelPoint {
  return [
    Math.round(from[0] + (to[0] - from[0]) * t),
    Math.round(from[1] + (to[1] - from[1]) * t),
  ]
}

function segmentIntersection(a: AtomicLine, b: AtomicLine): { t: number; u: number } | null {
  const [x1, y1] = a.from
  const [x2, y2] = a.to
  const [x3, y3] = b.from
  const [x4, y4] = b.to
  const denominator = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3)
  if (Math.abs(denominator) < 1e-9) return null

  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / denominator
  const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / denominator
  if (t < -1e-7 || t > 1 + 1e-7 || u < -1e-7 || u > 1 + 1e-7) return null

  return {
    t: Math.min(1, Math.max(0, t)),
    u: Math.min(1, Math.max(0, u)),
  }
}

function projectionParameter(point: PixelPoint, from: PixelPoint, to: PixelPoint): number | null {
  const vx = to[0] - from[0]
  const vy = to[1] - from[1]
  const lengthSquared = vx * vx + vy * vy
  if (lengthSquared === 0) return null

  const t = ((point[0] - from[0]) * vx + (point[1] - from[1]) * vy) / lengthSquared
  if (t < -1e-7 || t > 1 + 1e-7) return null

  const projected = pointAlong(from, to, Math.min(1, Math.max(0, t)))
  if (Math.hypot(projected[0] - point[0], projected[1] - point[1]) > 4) return null
  return t
}

const atomicLines: AtomicLine[] = []
Object.entries(WALKWAY_LINES).forEach(([parentKey, line]) => {
  for (let index = 1; index < line.length; index++) {
    const atomic: AtomicLine = {
      parentKey,
      from: line[index - 1],
      to: line[index],
      splits: [0, 1],
    }
    Object.values(NODE_PIXELS).forEach((pixel) => {
      const t = projectionParameter(pixel, atomic.from, atomic.to)
      if (t !== null) atomic.splits.push(t)
    })
    atomicLines.push(atomic)
  }
})

for (let first = 0; first < atomicLines.length; first++) {
  for (let second = first + 1; second < atomicLines.length; second++) {
    const hit = segmentIntersection(atomicLines[first], atomicLines[second])
    if (!hit) continue
    atomicLines[first].splits.push(hit.t)
    atomicLines[second].splits.push(hit.u)
  }
}

const roadNodes = new Map<string, RoadNode>()
Object.entries(NODE_PIXELS).forEach(([id, pixel]) => {
  roadNodes.set(id, {
    id,
    pixel,
    building: NODE_BUILDINGS[id],
    label: NODE_LABELS[id],
    selectable: true,
  })
})

const roadSegments: RoadSegmentGeometry[] = []
const seenSegments = new Set<string>()

atomicLines.forEach((line) => {
  const splits = [...new Set(line.splits.map((value) => Math.round(value * 1e6) / 1e6))]
    .sort((a, b) => a - b)

  for (let index = 1; index < splits.length; index++) {
    const from = pointAlong(line.from, line.to, splits[index - 1])
    const to = pointAlong(line.from, line.to, splits[index])
    const a = nodeIdForPixel(from)
    const b = nodeIdForPixel(to)
    if (a === b) continue

    if (!roadNodes.has(a)) {
      roadNodes.set(a, { id: a, pixel: from, label: 'Road junction', selectable: false })
    }
    if (!roadNodes.has(b)) {
      roadNodes.set(b, { id: b, pixel: to, label: 'Road junction', selectable: false })
    }

    const segmentKey = `${line.parentKey}:${[a, b].sort().join('|')}`
    if (seenSegments.has(segmentKey)) continue
    seenSegments.add(segmentKey)

    roadSegments.push({
      id: segmentKey,
      a,
      b,
      parentKey: line.parentKey,
      pixels: [from, to],
      lengthPx: Math.hypot(to[0] - from[0], to[1] - from[1]),
    })
  }
})

export const ROAD_NODES = [...roadNodes.values()]
export const ROAD_SEGMENT_GEOMETRIES = roadSegments
export const ALL_NODE_PIXELS: Record<string, PixelPoint> = Object.fromEntries(
  ROAD_NODES.map((node) => [node.id, node.pixel]),
)

export function walkwayLengthPx(parentKey: string): number {
  const line = WALKWAY_LINES[parentKey]
  if (!line) return 0
  let total = 0
  for (let index = 1; index < line.length; index++) {
    total += Math.hypot(line[index][0] - line[index - 1][0], line[index][1] - line[index - 1][1])
  }
  return total
}

export function walkwayToImagePositions(parentKey: string): LatLngTuple[] {
  const line = WALKWAY_LINES[parentKey]
  if (line) return line.map(toLeafletPoint)
  const [a, b] = parentKey.split('|')
  return [NODE_PIXELS[a], NODE_PIXELS[b]].filter(Boolean).map(toLeafletPoint)
}

export function routeToImagePositions(path: string[]): LatLngTuple[] {
  const points = path
    .map((id) => ALL_NODE_PIXELS[id] ?? [MAP_WIDTH / 2, MAP_HEIGHT / 2])
    .filter((point, index, all) => index === 0 || point[0] !== all[index - 1][0] || point[1] !== all[index - 1][1])

  return points.map(toLeafletPoint)
}
