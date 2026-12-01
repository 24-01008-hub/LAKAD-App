import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Map as LeafletMap } from 'leaflet'
import {
  Accessibility,
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Building2,
  ClipboardCheck,
  Compass,
  FileText,
  Footprints,
  Layers,
  Lightbulb,
  Maximize2,
  Minus,
  MousePointer2,
  Navigation,
  Plus,
  Route as RouteIcon,
  Search,
  Timer,
  Users,
  X,
} from 'lucide-react'
import { CampusMap, type MapFocusTarget } from '../components/CampusMap'
import { ScrollItem, ScrollReveal } from '../components/ScrollReveal'
import { BUILDINGS, BUILDING_BY_ID } from '../data/campus'
import { NODES } from '../data/graph'
import {
  findRouteWithWaypoints,
  findShortestPath,
  nodeLabel,
  ROUTE_PREFERENCE_LABELS,
  type RoutePreference,
} from '../data/pathfinding'
import { QUEUE_PRESETS, estimateService, type QueueLevel } from '../data/servicePaths'
import { getServicePlan, type GuideStep } from '../data/serviceGuides'
import { CAMPUS_QUERIES } from '../data/services'
import { useRouteScheduleStatus, useRouteScheduleStore } from '../store/useRouteScheduleStore'

const QUEUE_LEVELS: QueueLevel[] = ['light', 'normal', 'heavy']
const MAP_PREFERENCES: RoutePreference[] = ['time', 'distance', 'hops']

function parsePreference(value: string | null): RoutePreference {
  return value === 'distance' || value === 'hops' ? value : 'time'
}

export function MapPage() {
  const status = useRouteScheduleStatus()
  const setAccessibleOnly = useRouteScheduleStore((state) => state.setAccessibleOnly)
  const [searchParams, setSearchParams] = useSearchParams()
  const destinationParam = searchParams.get('destination')
  const fromParam = searchParams.get('from')
  const serviceParam = searchParams.get('service')
  const queueParam = searchParams.get('queue')
  const viaParam = searchParams.get('via')
  const avoidParam = searchParams.get('avoid')
  const preference = parsePreference(searchParams.get('mode'))
  const avoidEdges = useMemo(
    () => (avoidParam ? new Set([avoidParam]) : undefined),
    [avoidParam],
  )
  const viaIds = useMemo(() => {
    if (!viaParam) return []
    const match = NODES.find((node) => node.id === viaParam || node.building === viaParam)
    return match ? [match.id] : []
  }, [viaParam])
  const serviceQuery = serviceParam ? CAMPUS_QUERIES.find((service) => service.id === serviceParam) : undefined
  const queue: QueueLevel =
    queueParam === 'light' || queueParam === 'heavy' ? queueParam : 'normal'
  const initialStart = fromParam && BUILDING_BY_ID[fromParam] ? fromParam : 'entrance'

  const [start, setStart] = useState(initialStart)
  const [destination, setDestination] = useState(
    destinationParam && BUILDING_BY_ID[destinationParam] ? destinationParam : 'cics',
  )
  const [focus, setFocus] = useState<MapFocusTarget>({ type: 'all' })
  const [query, setQuery] = useState('')
  const [zoom, setZoom] = useState(-1)
  const lastSelectedRef = useRef(destination)
  const leafletMapRef = useRef<LeafletMap | null>(null)

  const handleMapReady = useCallback((map: LeafletMap) => {
    leafletMapRef.current = map
  }, [])
  const handleZoomChange = useCallback((nextZoom: number) => {
    setZoom(nextZoom)
  }, [])

  useEffect(() => {
    if (!destinationParam || !BUILDING_BY_ID[destinationParam]) return
    setDestination(destinationParam)
    lastSelectedRef.current = destinationParam
    setStart(fromParam && BUILDING_BY_ID[fromParam] ? fromParam : 'entrance')
    setFocus({ type: 'route' })
  }, [destinationParam, fromParam, viaParam])

  const servicePlan = useMemo(
    () =>
      serviceQuery
        ? estimateService(
            serviceQuery,
            queue,
            fromParam && BUILDING_BY_ID[fromParam] ? fromParam : 'entrance',
            status.options,
          )
        : null,
    [serviceQuery, queue, fromParam, status.options],
  )

  const serviceGuide = useMemo(() => (serviceQuery ? getServicePlan(serviceQuery.id) : null), [serviceQuery])

  const serviceProcess = useMemo(() => {
    if (!servicePlan || !serviceQuery) return []

    const fallbackSteps: GuideStep[] = servicePlan.path.steps.map((step, index) => ({
      id: `service-step-${index}`,
      title: step.title,
      office: step.office ?? BUILDING_BY_ID[step.buildingId]?.shortName ?? 'Campus office',
      buildingId: step.buildingId,
      floor: step.floor,
      action: step.detail,
      minutes: step.minutes,
      documents: [],
      queueSensitive: step.queueSensitive,
    }))
    const steps = serviceGuide?.steps ?? fallbackSteps
    let previous = servicePlan.start

    return steps.map((step, index) => {
      const leg = findShortestPath(previous, step.buildingId, status.options)
      previous = step.buildingId
      const adjustedMinutes = step.queueSensitive
        ? Math.max(1, Math.round(step.minutes * QUEUE_PRESETS[queue].multiplier))
        : step.minutes
      const documents = serviceGuide?.documents.filter((document) => step.documents.includes(document.id)) ?? []

      return { step, leg, adjustedMinutes, documents, index }
    })
  }, [servicePlan, serviceQuery, serviceGuide, status.options, queue])

  const route = useMemo(
    () => servicePlan?.route ?? findRouteWithWaypoints(start, destination, viaIds, {
      ...status.options,
      preference,
      avoidEdges,
    }),
    [servicePlan, start, destination, viaIds, status.options, preference, avoidEdges],
  )

  useEffect(() => {
    if (servicePlan) setFocus({ type: 'route' })
  }, [servicePlan])

  const updateQueue = (next: QueueLevel) => {
    const params = new URLSearchParams(searchParams)
    params.set('queue', next)
    setSearchParams(params, { replace: true })
  }

  const updatePreference = (next: RoutePreference) => {
    const params = new URLSearchParams(searchParams)
    params.set('mode', next)
    setSearchParams(params, { replace: true })
  }

  const clearServicePath = () => {
    const params = new URLSearchParams(searchParams)
    params.delete('service')
    params.delete('queue')
    setSearchParams(params, { replace: true })
  }

  const filteredBuildings = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return BUILDINGS
    return BUILDINGS.filter((building) =>
      `${building.name} ${building.shortName} ${building.category}`.toLowerCase().includes(term),
    )
  }, [query])

  const selectDestination = (id: string) => {
    setDestination(id)
    lastSelectedRef.current = id
    setFocus({ type: 'building', id })
  }

  const handlePopupClose = (id: string) => {
    if (id !== lastSelectedRef.current) return
    setFocus(route.found ? { type: 'route' } : { type: 'all' })
  }

  return (
    <div className="page-container relative overflow-hidden">
      <span className="ambient-orb pointer-events-none absolute -right-24 -top-24 h-72 w-72" />

      {!servicePlan && (
        <ScrollReveal direction="up" className="relative">
          <div className="hero-mesh surface relative overflow-hidden p-6 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="eyebrow flex items-center gap-2">
                  <Compass size={16} /> Least-time campus pathfinder
                </p>
                <h1 className="page-title mt-3">Route Map</h1>
                <p className="mt-3 max-w-2xl muted">
                  Trace the fastest walking path on the labelled Alangilan site plan. Closed walkways,
                  holidays, and accessibility rules are applied before the route is drawn.
                </p>
              </div>
              <div className="spartan-dark greek-border on-dark rounded-2xl px-5 py-4 text-white shadow-lg">
                <p className="text-xs uppercase tracking-[0.22em] text-gold">Campus</p>
                <p className="display-font mt-1 text-lg">Alangilan, Batangas City</p>
                <p className="mt-1 text-xs text-white/60">13.7841° N, 121.0744° E</p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal direction="scale" delay={0.08} className="surface relative mt-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-end gap-4">
          {!servicePlan && (
            <>
              <label className="min-w-[200px] flex-1 text-sm font-semibold">
                <span className="mb-2 flex items-center gap-2">
                  <Navigation size={15} className="text-brand" /> Starting point
                </span>
                <select
                  value={start}
                  onChange={(event) => {
                    setStart(event.target.value)
                    setFocus({ type: 'route' })
                  }}
                  className="field modern-field mt-0 w-full"
                >
                  {BUILDINGS.map((building) => (
                    <option key={building.id} value={building.id}>{building.name}</option>
                  ))}
                </select>
              </label>

              <label className="min-w-[200px] flex-1 text-sm font-semibold">
                <span className="mb-2 flex items-center gap-2">
                  <Building2 size={15} className="text-brand" /> Destination
                </span>
                <select
                  value={destination}
                  onChange={(event) => selectDestination(event.target.value)}
                  className="field modern-field mt-0 w-full"
                >
                  {BUILDINGS.map((building) => (
                    <option key={building.id} value={building.id}>{building.name}</option>
                  ))}
                </select>
              </label>
            </>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn-secondary ${focus.type === 'route' || focus.type === 'building' ? 'chip-active' : ''}`}
              onClick={() => setFocus({ type: 'route' })}
            >
              <RouteIcon size={16} /> Fit route
            </button>
            <button
              type="button"
              className={`btn-secondary ${focus.type === 'all' ? 'chip-active' : ''}`}
              onClick={() => setFocus({ type: 'all' })}
            >
              <Layers size={16} /> Show campus
            </button>
            <button
              type="button"
              className={`btn-secondary ${status.accessibleOnly ? 'chip-active' : ''}`}
              onClick={() => setAccessibleOnly(!status.accessibleOnly)}
            >
              <Accessibility size={16} /> Step-free
            </button>
          </div>
          </div>

          {!servicePlan && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/8 pt-5">
              <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">Route mode</span>
              {MAP_PREFERENCES.map((item) => {
                const Icon = item === 'time' ? Timer : item === 'distance' ? Footprints : RouteIcon
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => updatePreference(item)}
                    className={`chip ${preference === item ? 'chip-active' : ''}`}
                    aria-pressed={preference === item}
                  >
                    <Icon size={14} /> {ROUTE_PREFERENCE_LABELS[item]}
                  </button>
                )
              })}
              <Link
                to={`/explore?from=${start}&destination=${destination}&mode=${preference}${viaParam ? `&via=${viaParam}` : ''}${avoidParam ? `&avoid=${avoidParam}` : ''}`}
                className="soft-tag ml-auto transition hover:border-brand/30 hover:text-brand"
              >
                Compare routes <ArrowRight size={13} />
              </Link>
            </div>
          )}

          {servicePlan && serviceQuery && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-2xl border border-gold/30 bg-gold/[0.07] p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow eyebrow-gold"><Navigation size={14} /> Service path · {serviceQuery.prompt}</p>
                <p className="mt-2 text-sm font-bold text-ink">
                  From {BUILDING_BY_ID[servicePlan.start]?.shortName} · ~{servicePlan.totalMinutes} min · {servicePlan.stops} stops · {servicePlan.walkMinutes} min walking
                </p>
                <p className="mt-1 text-xs muted">{servicePlan.path.overview}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/services/${serviceQuery.id}`} className="btn-primary">
                  Full guide <BookOpenCheck size={15} />
                </Link>
                <button type="button" onClick={clearServicePath} className="btn-secondary">
                  <X size={15} /> Exit service path
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {QUEUE_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => updateQueue(level)}
                  className={`chip ${queue === level ? 'chip-active' : ''}`}
                >
                  <Users className="h-3.5 w-3.5" /> {QUEUE_PRESETS[level].label}
                </button>
              ))}
              <span className="ml-auto text-[11px] muted">{QUEUE_PRESETS[queue].note}</span>
            </div>
          </motion.div>
        )}

        {route.found && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-ink/5 bg-white/60 px-4 py-3 text-sm">
            <span className="flex items-center gap-1.5 font-bold text-brand"><Timer size={14} /> {route.minutes} min</span>
            <span className="muted">{route.distanceMeters} m · {route.hops} walkway segments</span>
            <span className="muted">·</span>
            <span className="font-bold text-bronze">{ROUTE_PREFERENCE_LABELS[preference]}</span>
            <span className="muted">·</span>
            <span className="muted">{route.accessible ? 'Step-free route' : 'Includes steps'}</span>
            {viaIds.length > 0 && (
              <>
                <span className="muted">·</span>
                <span className="muted">Via {NODES.find((node) => node.id === viaIds[0])?.label ?? nodeLabel(viaIds[0])}</span>
              </>
            )}
            {avoidEdges && (
              <>
                <span className="muted">·</span>
                <span className="muted">Avoiding selected walkway</span>
              </>
            )}
            {servicePlan && (
              <>
                <span className="muted">·</span>
                <span className="font-bold text-bronze">~{servicePlan.totalMinutes} min total</span>
              </>
            )}
          </div>
        )}

        {(status.campusClosed || status.closedEdges.size > 0 || !route.found) && (
          <div className="notice notice-danger mt-4 flex flex-wrap items-center gap-3 px-4 py-3">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="text-xs font-extrabold text-red-800">
                {!route.found ? 'No route available' : status.campusClosed ? 'Campus navigation is closed today' : 'Some walkways are closed today'}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-red-700">
                {route.reason ?? status.reasons.join(' · ')}
              </p>
            </div>
          </div>
        )}
      </ScrollReveal>

      <div className="relative mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <ScrollReveal direction="left" className="surface map-frame overflow-hidden p-2 sm:p-3">
          <div className="relative h-[520px] w-full overflow-hidden rounded-2xl lg:h-[640px]">
            <CampusMap
              route={route}
              destinationId={destination}
              focus={focus}
              closedEdges={status.closedEdges}
              accessibleOnly={status.accessibleOnly}
              onBuildingSelect={selectDestination}
              onPopupClose={handlePopupClose}
              onMapReady={handleMapReady}
              onZoomChange={handleZoomChange}
            />

            {route.found && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.35 }}
                className="pointer-events-none absolute left-3 top-3 z-[1200] rounded-xl border border-ink/5 bg-white/90 px-3 py-2 shadow-lg backdrop-blur"
              >
                <div className="flex items-center gap-2">
                  <span className="pulse-dot h-2 w-2 rounded-full bg-brand" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">
                    {servicePlan ? 'Service path' : 'Planned route'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-ink">
                  {servicePlan ? (
                    `${servicePlan.stops} stops · ~${servicePlan.totalMinutes} min`
                  ) : (
                    <>
                      {BUILDING_BY_ID[start]?.shortName} <span className="text-brand">→</span>{' '}
                      {BUILDING_BY_ID[destination]?.shortName}
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-[10px] muted">
                  {route.minutes} min · {route.distanceMeters} m · {route.hops} segments
                </p>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.26, duration: 0.35 }}
              className="absolute right-3 top-3 z-[1200] flex flex-col gap-1.5"
            >
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => leafletMapRef.current?.zoomIn()}
                className="grid h-8 w-8 place-items-center rounded-lg border border-ink/5 bg-white/90 text-brand shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:bg-brand hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => leafletMapRef.current?.zoomOut()}
                className="grid h-8 w-8 place-items-center rounded-lg border border-ink/5 bg-white/90 text-brand shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:bg-brand hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Show whole campus"
                onClick={() => setFocus({ type: 'all' })}
                className="grid h-8 w-8 place-items-center rounded-lg border border-ink/5 bg-white/90 text-brand shadow-md backdrop-blur transition hover:-translate-y-0.5 hover:bg-brand hover:text-white"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.35 }}
              className="pointer-events-none absolute bottom-3 left-3 z-[1200] flex items-center gap-2 rounded-full border border-ink/5 bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-ink/70 shadow-md backdrop-blur"
            >
              <MousePointer2 className="h-3 w-3 text-brand" /> Drag to pan <span className="text-ink/25">·</span> Zoom {zoom}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.38, duration: 0.35 }}
              className="map-legend pointer-events-none absolute bottom-3 right-3 z-[1200] hidden items-center gap-3 rounded-full px-3 py-1.5 text-[10px] font-bold text-ink/70 sm:flex"
            >
              <span className="flex items-center gap-1.5"><span className="map-legend-swatch" /> Route</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" /> Start</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold" /> Destination</span>
              {status.closedEdges.size > 0 && (
                <span className="flex items-center gap-1.5 text-red-600">
                  <span className="h-0.5 w-4 rounded-full bg-red-600" /> Closed
                </span>
              )}
            </motion.div>
          </div>
        </ScrollReveal>

        <ScrollReveal
          direction="right"
          className="space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1"
        >
          {servicePlan && serviceQuery && serviceGuide && serviceGuide.documents.length > 0 && (
            <section className="surface p-5 sm:p-6">
              <p className="eyebrow"><FileText className="h-3.5 w-3.5" /> Before you go</p>
              <h2 className="display-font mt-2 text-2xl font-bold">Prepare these</h2>
              <ul className="mt-4 space-y-2">
                {serviceGuide.documents.map((document) => (
                  <li key={document.id} className="flex gap-2 rounded-xl bg-white/60 p-3">
                    <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                    <div>
                      <p className="text-xs font-bold text-ink">{document.label}</p>
                      <p className="mt-0.5 text-[11px] muted">{document.source}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="surface p-5 sm:p-6">
            <p className="eyebrow">{servicePlan ? 'Service directions' : 'Turn-by-turn'}</p>
            <h2 className="display-font mt-2 text-2xl font-bold">
              {servicePlan ? 'Complete this process' : 'Walking directions'}
            </h2>
            <div className="mt-4 space-y-3">
              {servicePlan && serviceQuery ? (
                <ol className="space-y-3">
                  {serviceProcess.map(({ step, leg, adjustedMinutes, documents, index }) => (
                    <li key={step.id} className="rounded-xl border border-ink/5 bg-white/60 p-3">
                      <div className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold leading-snug">{step.title}</p>
                          <p className="mt-1 text-[11px] font-bold text-brand">
                            {step.office}{step.floor ? ` · ${step.floor}` : ''}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed muted">{step.action}</p>
                          {documents.length > 0 && (
                            <div className="mt-2 rounded-lg bg-brand/[0.05] p-2">
                              <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand/70">Bring</p>
                              <p className="mt-1 text-[11px] leading-relaxed text-ink/65">
                                {documents.map((document) => document.label).join(' · ')}
                              </p>
                            </div>
                          )}
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <span className="chip !py-0.5 !text-[10px]"><ClipboardCheck className="h-3 w-3 text-brand" /> ~{adjustedMinutes} min</span>
                            <span className="chip !py-0.5 !text-[10px]">
                              <Footprints className="h-3 w-3 text-bronze" />
                              {leg.found && leg.hops > 0 ? `${leg.minutes} min · ${leg.distanceMeters} m` : 'Same building'}
                            </span>
                            {step.floor && <span className="chip !py-0.5 !text-[10px]">{step.floor}</span>}
                          </div>
                          {!leg.found && (
                            <p className="mt-2 text-[11px] font-semibold text-red-600">
                              {leg.reason ?? 'This walking leg is unavailable.'}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Link to={`/services/${serviceQuery.id}`} className="text-[11px] font-bold text-brand hover:underline">
                              Full guide <ArrowRight className="inline h-3 w-3" />
                            </Link>
                            <Link to={`/places/${step.buildingId}`} className="text-[11px] font-bold text-ink/55 hover:text-brand hover:underline">
                              Building details
                            </Link>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : route.found && route.steps.length > 0 ? (
                route.steps.map((step, index) => (
                  <div key={`${step.instruction}-${index}`} className="flex gap-3 rounded-xl border border-ink/5 bg-white/60 p-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold leading-snug">{step.instruction}</p>
                      <p className="mt-1 text-xs muted">
                        {step.distance} m · {step.minutes} min · {step.walkway}
                        {!step.accessible && ' · has steps'}
                      </p>
                    </div>
                  </div>
                ))
              ) : route.found ? (
                <p className="muted">You are already at your destination.</p>
              ) : (
                <p className="text-sm font-semibold text-red-600">{route.reason}</p>
              )}
            </div>
          </section>

          {servicePlan && serviceGuide && serviceGuide.tips.length > 0 && (
            <section className="surface-soft p-5 sm:p-6">
              <p className="eyebrow"><Lightbulb className="h-3.5 w-3.5" /> Good to know</p>
              <ul className="mt-4 space-y-2">
                {serviceGuide.tips.map((tip) => (
                  <li key={tip} className="flex gap-2 text-xs leading-relaxed muted">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /> {tip}
                  </li>
                ))}
              </ul>
              {serviceGuide.caution && (
                <p className="mt-4 rounded-xl border border-gold/25 bg-gold/[0.07] p-3 text-[11px] leading-relaxed text-bronze">
                  {serviceGuide.caution}
                </p>
              )}
            </section>
          )}

          {!servicePlan && (
            <section className="surface p-5 sm:p-6">
              <p className="eyebrow">Route destinations</p>
              <h2 className="display-font mt-2 text-2xl font-bold">Jump to a destination</h2>
              <label className="field mt-4 flex items-center gap-2">
                <Search size={16} className="text-brand" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search buildings"
                  className="w-full bg-transparent outline-none"
                />
              </label>
              <ScrollReveal stagger className="mt-4 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                {filteredBuildings.map((building) => (
                  <ScrollItem key={building.id} direction="up">
                    <button
                      type="button"
                      onClick={() => selectDestination(building.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition ${
                        destination === building.id
                          ? 'border-brand/30 bg-brand/10'
                          : 'border-ink/5 bg-white/60 hover:border-brand/20 hover:bg-canvas'
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-semibold">{building.shortName}</span>
                        <span className="block text-xs muted">{building.category}</span>
                      </span>
                      <ArrowRight size={16} className="shrink-0 text-brand" />
                    </button>
                  </ScrollItem>
                ))}
              </ScrollReveal>
              {filteredBuildings.length === 0 && (
                <p className="mt-4 text-sm muted">No buildings match “{query}”.</p>
              )}
            </section>
          )}
        </ScrollReveal>
      </div>
    </div>
  )
}
